import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EntityManager, FindOptionsOrder, FindOptionsRelations, FindOptionsSelect, FindOptionsWhere, In, IsNull, Repository } from 'typeorm';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { Batch, BatchData, Ecf, EcfItem, EcfTracer, EcfTypeEnum, EconomicCategoryTypeEnum, MasterDataTC, OnEventEnum, TypeOfIncome, TypeTaxReceipt } from '../../domain';
import { Captcha, EMIT_EVENT_NAMES, IPaginationResponseType, IPaginationType, RPC_EVENT_PATTERNS, getLimitAndSkip, sqlDateToDate } from '../../common';
import { EventManagerService } from './event-manager.service';
import { DateTime } from 'luxon';
import { MasterDataTcEmailPayloadFactory } from '../factories';
import { ConfigService } from '@nestjs/config';
import { RedisClientService } from './redis-client.service';
import { chunk, isNil, random } from 'lodash';
import { InvoiceManualRncForeignerDTO } from '../dtos/invoice-manual-rnc-foreigner.dto';
import { IBusinessGateway, IEncryptor, ITokenManager } from '../../infra';
import { firstValueFrom, map } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { TaxPayerInfoDto, TaxPayerStatusEnum } from '../dtos';

@Injectable()
export class MetaDataTCService{
    private tokenManager: ITokenManager;
    private encryptor: IEncryptor;
    private readonly logger = new Logger(MetaDataTCService.name);
    constructor(
        private readonly manager: EntityManager,
        private readonly em: EventManagerService,
        private readonly ee: EventEmitter2,
        private readonly config: ConfigService,
        private readonly redisCli: RedisClientService,
        gateway: IBusinessGateway,
        private httpService: HttpService,
    ) {
        this.tokenManager = gateway.tokenManager;
        this.encryptor = gateway.encryptor;
    }

    async getPage(
        paginationDto?: IPaginationType,
        where?: FindOptionsWhere<MasterDataTC>[] | FindOptionsWhere<MasterDataTC>,
        relations?: FindOptionsRelations<MasterDataTC>,
        order?: FindOptionsOrder<MasterDataTC>,
        select?: FindOptionsSelect<MasterDataTC>,
      ): Promise<IPaginationResponseType<MasterDataTC>> {
        const { skip, limit } = getLimitAndSkip(paginationDto);

        const [result, count] = await this.manager.getRepository(MasterDataTC).findAndCount({
          where,
          order,
          skip,
          select,
          take: limit,
          relations,
        });

        return { count, limit, skip: paginationDto.skip, result };
    }

    async get(
        where?: FindOptionsWhere<MasterDataTC>[] | FindOptionsWhere<MasterDataTC>,
        relations?: FindOptionsRelations<MasterDataTC>,
        messageError?: string
        ): Promise<MasterDataTC> {
        const entity = await this.manager.getRepository(MasterDataTC).findOne({
            where: where,
            relations: relations,
        });
        if (!entity)
            throw new NotFoundException(messageError || 'Record Not Found');

        return entity;
    }

    private isRunningTC = false;
    @OnEvent(OnEventEnum.MASTER_DATA_TC)
    async batchEvent ({ lockKey }){
        this.logger.log(`Ejecutando evento de MasterDataTC: ${lockKey}`);
        /* Sale si aún no ha finalizado un proceso anterior */
        if (this.isRunningTC == true) {
            this.logger.log("Proceso no iniciado, otro proceso ya está en ejecución");
            return;
        }
        /* Bloquea el inicio de otros procesos */
        this.isRunningTC = true;

        const masterDataRepository = this.manager.getRepository(MasterDataTC);

        /* Validar si quedan registros processing de un proceso anterior fallido. */
        const someOldProcessing = await masterDataRepository.findOne({
                select: ['id', 'processedAt'],
                where: { status: In([MasterDataTcStatusEnum.PROCESSING]) },
                order: { id: "ASC" },
        });

        /* Marca los processing viejos encontrados como disponibles para el próximo proceso */
        if (someOldProcessing) {
            const recordTime = sqlDateToDate(someOldProcessing.processedAt);
            const currentTime = DateTime.now();
            const diffMinutes = currentTime.diff(recordTime, 'minutes').minutes;
            if (diffMinutes >= 20){
                await masterDataRepository.update(
                    { status: MasterDataTcStatusEnum.PROCESSING }, 
                    { status: MasterDataTcStatusEnum.COMPLETED }
                );
            }
        }

        /* Inicia el envío por lotes */
        try{
            await this.processBatch();
        }catch(error){
            this.logger.error("Error cargar los lotes", error);
        }
        /* Desbloquea al micro WORKER para que siga invocando este evento */
        await this.redisCli.releaseLock(lockKey);
        /* Desbloquea el inicio de otros procesos */
        this.isRunningTC = false;
        return true;
    }

    /*
    * Procesar Batch
    */
    async processBatch() {
        this.logger.log("Inicio de proceso de MasterDataTc hacia ms-encf");
        try {
            const limit = Number(this.config.get('BATCH_CHUNK_SIZE') || 1000);
            /* Consultando próximo lote de registros pendientes de enviar a ms-encf para generación de ENCF */
            const masterDataRepo = this.manager.getRepository(MasterDataTC);
            const masterDataTCs: MasterDataTcDto[] = await masterDataRepo.createQueryBuilder("md")
                .select([
                    `id`, 
                    `transaction_type`, 
                    `description`, 
                    `amount`, 
                    `identification`, 
                    `identification_type`, 
                    `client_name`,
                ])
                .where("md.status = :status", { status: MasterDataTcStatusEnum.COMPLETED })
                .orderBy("md.id", "ASC")
                .limit(limit)
                .getRawMany();
            if (masterDataTCs.length == 0) {
                this.logger.log("Nada que procesar desde MasterDataTc hacia ms-encf");
                return;
            }

            /* Marcando registros del lote con estado procesando */
            let ids = (masterDataTCs.length > 0) ? masterDataTCs.map((item) => item.id) : [];
            await this.setMasterDataStatus(ids, MasterDataTcStatusEnum.PROCESSING, masterDataRepo);

            const { batchData, removeIds } = await this.prepareBatchDatas(masterDataTCs);

            // Eliminar IDs que no fueron procesados correctamente
            if(removeIds.length > 0){
                ids = ids.filter((item) => !removeIds.includes(item));
            }

            if(batchData.length == 0){
                return;//TODO: si sale cuando no hay nada no marca completados los removeIds
            }

            const em = this.em;
            await this.manager.transaction(async (transactionalEntityManager) => {
                /* Guardando el lote de datos en la base de datos */
                const lote = "TC_" + Captcha(15, 'alphaWithDayYear');
                const batch = {
                  name: lote,
                  metadata: { replyTo: RPC_EVENT_PATTERNS.ENCF_MANCOF_MASTER_DATA_TC_RESPONSE.pattern },
                  status: MasterDataTcStatusEnum.SENT,
                } as unknown as Batch;
                const insertedBatchMain = await transactionalEntityManager.save(Batch, batch);

                /* Guardando la data del batch manejando, actualizando ante conflictos */
                const batchDetails = batchData.map(item => ({
                    masterDataTcId: item.masterDataTcId,
                    numTxn: item.numTxn,
                    ecf: item.ecf,
                    batch: insertedBatchMain
                }));
                await transactionalEntityManager.upsert(BatchData, batchDetails, {
                    conflictPaths: ["masterDataTcId"], 
                    skipUpdateIfNoValuesChanged: true,
                });

                const payload = {
                    data: batchData.map((item) => item.ecf),
                    headers: {
                        lote: lote
                    }
                };

                em.emit(EMIT_EVENT_NAMES.GENERAR_ENCF_MASTER_DATA_TC, { data: payload, _metas: { replyTo: RPC_EVENT_PATTERNS.ENCF_MANCOF_MASTER_DATA_TC_RESPONSE.pattern } }, { justSend: true });

                // Indicar que han sido enviados
                await this.setMasterDataStatus(ids, MasterDataTcStatusEnum.SENT, masterDataRepo);

                /* Marca para reprocesar los registros fallidos */
                await this.setMasterDataStatus(removeIds, MasterDataTcStatusEnum.COMPLETED, masterDataRepo);
            });

            this.logger.log("Fin del proceso de MasterDataTc hacia ms-encf");

            const recordsSent = await masterDataRepo.createQueryBuilder("md")
                .select('count(md.id) as total')
                .where(`md.status in ('${MasterDataTcStatusEnum.COMPLETED}','${MasterDataTcStatusEnum.PROCESSING}')`)
                .getRawOne();
            // Enviar notifiación
            const hasPendingOrProcessing = Number(recordsSent?.total || 0) > 0;
            const destinationEmails: string[] = this.config.get('MASTER_DATA_TC_EMAIL')?.split(';') || [];
            if (!hasPendingOrProcessing && destinationEmails.length > 0) {
                const factory = MasterDataTcEmailPayloadFactory.new(
                    {},
                    destinationEmails // A quien se le notificara que se han enviando a procesar los comprobantes
                );

                // no hay un await porque no se requiere respuesta de envío de correo
                this.ee.emit(OnEventEnum.EMAIL_SEND, factory);
            }
        }catch(error){
            this.logger.error("Error al procesar las TC de master data", error);
        }
    }

    /**
     * Cambia el estado de los registros de MasterData indicados
     * @param ids Lista de ids a cambiar
     * @param status Estado a cambiar
     * @param masterDataRepository Repositorio de MasterData
     */
    async setMasterDataStatus(
        ids: number[], 
        status: MasterDataTcStatusEnum, 
        masterDataRepository: Repository<MasterDataTC>,
    ): Promise<void> {
        if(!ids || ids.length == 0) {
            return;
        } 
        const updateSize = 50;
        let startIndex = 0;
        let endIndex = 0;
        let records = [];
        if (ids.length > updateSize) {
            const newSize = Math.round(ids.length / updateSize) + 1;
            startIndex = 0;
            endIndex = 0;
            records = [];
            for (let i = 0; i < newSize; i++) {
                startIndex = i * updateSize;
                endIndex = startIndex + updateSize;
                records = ids?.slice(startIndex, endIndex);
                if (records.length == 0) { // si está vacío, no hacer nada
                    continue;
                }
                await masterDataRepository.update({ id: In(records) }, { status });
            }
        } else {
            await masterDataRepository.update({ id: In(ids) }, { status });
        }
    }

    /**
     * Prepara los datos por lotes para procesar los elementos MasterDataTcDto, determinando el tipo de comprobante
     * según el tipo y estado de identificación del contribuyente. Maneja solicitudes concurrentes en bloques
     * para obtener información del contribuyente y construye la estructura de datos necesaria para el procesamiento posterior.
     * 
     * - Para RNC (personas jurídicas), siempre asigna el tipo de comprobante de crédito fiscal electrónico.
     * - Para CÉDULA (personas físicas), consulta el estado del contribuyente y asigna comprobante de crédito fiscal
     *   si el estado es ACTIVO, SUSPENDIDO o TEMPORAL.
     * - Para EXTRANJERO, establece los campos correspondientes para identificación extranjera.
     * - Maneja errores recopilando los IDs de los elementos que fallaron al obtener la información del contribuyente.
     * - Introduce un retardo entre bloques para cumplir con restricciones de sistemas externos.
     * 
     * @param masterDataTCs - Arreglo de objetos MasterDataTcDto a procesar en lote.
     * @returns Un objeto que contiene:
     *   - batchData: Arreglo de datos procesados listos para el procesamiento posterior.
     *   - removeIds: Arreglo de IDs de elementos que fallaron y deben ser removidos del procesamiento.
     */
    async prepareBatchDatas(masterDataTCs: MasterDataTcDto[]): Promise<{ batchData: any[], removeIds: number[] }> {
        const batchData = [];
        const removeIds: number[] = [];
        /* Prepara las facturas a crear en el lote con el tipo según el contribuyente */
        const taxPayerMap = {};
        const chunkSize = Number(this.config.get('TAX_PAYER_CONCURRENT_REQUESTS') || '1');
        const dataChunks = chunk(masterDataTCs, chunkSize);
        for (let index = 0; index < dataChunks.length; index++){
            const dataElements = dataChunks[index];
            const promises = dataElements.map(async (masterDataTC) => {
                const { identification_type: docType, identification: doc } = masterDataTC;
                try {
                    let taxType = EcfTypeEnum.electronicConsumptionInvoice;
                    /* Verifica si debe indicar crédito fiscal */
                    if (docType == DocTypeEnum.RNC) {
                        /* Siempre indica crédito fiscal a las personas jurídicas, sin validar estado */
                        taxType = EcfTypeEnum.electronicTaxCreditInvoice;
                    } else if (docType == DocTypeEnum.CEDULA) {
                        /* Verifica si ya se ha consultado durante este proceso */
                        const taxPayerKey = `${docType}_${doc}`;
                        let taxPayer = taxPayerMap[taxPayerKey];
                        if (!taxPayer) {
                            /* Consulta la info del contribuyente en el micro Core */
                            taxPayer = await this.getMsEncfTaxPayerInfo(docType, doc);
                            /* Almacena la respuesta si contiene datos */
                            if (taxPayer?.id) {
                                taxPayerMap[taxPayerKey] = taxPayer;
                            }
                        }
                        /* Indica crédito fiscal para los estados válidos especificados por el funcional */
                        // https://teams.microsoft.com/l/message/19:9d9ea9cfe65947a18cc50c5ba7360e41@thread.v2/1746802572072?context=%7B%22contextType%22%3A%22chat%22%7D
                        const { ACTIVE, SUSPENDED, TEMPORAL } = TaxPayerStatusEnum;
                        if ([ACTIVE, SUSPENDED, TEMPORAL].includes(taxPayer?.estadoRnc)) {
                            taxType = EcfTypeEnum.electronicTaxCreditInvoice;
                        }
                    }
                    /* Agrega la transacción al lote a procesar si no falla la determinación del tipo de factura */
                    const code = "TC" + Captcha(15, 'alphaWithDayYear');
                    const isForeigner = docType == DocTypeEnum.FOREIGNER;
                    batchData.push({
                        masterDataTcId: masterDataTC.id,
                        numTxn: code,
                        ecf: {
                            "numTXN": code,
                            "tipoeCF": taxType,
                            "tipoIngresos": "02",
                            "tipoPago": 1,
                            "fechaEmision": DateTime.local().toISODate(),
                            "rncComprador": isForeigner ? undefined : masterDataTC.identification,
                            "identificadorExtranjero": isForeigner ? masterDataTC.identification : undefined,
                            "razonSocialComprador": masterDataTC.client_name,
                            "indicadorMontoGravado": false,
                            "items": [
                                {
                                    "codigoItem": masterDataTC.transaction_type,
                                    "indicadorFacturacion": 4,
                                    "nombreItem": masterDataTC.description,
                                    "cantidadItem": 1,
                                    "precioUnitarioItem": masterDataTC.amount,
                                }
                            ]
                        },
                    });
                } catch({ message, code, response, }) {
                    removeIds.push(masterDataTC.id);
                    const logMessage = `Falla consultando contribuyente ${docType}_${doc}: ${code} - ${message}`;
                    this.logger.error(logMessage, response);
                }
            });
            await Promise.all(promises);

            // Delay para temas con catalogo 2.0
            await this.wait(1000, 1500);
        }
        // end for
        return { batchData, removeIds };
    }

    /**
     * @desc Obtener datos de contribuyente fiscal
     */
    async getMsEncfTaxPayerInfo(docType: DocTypeEnum, doc: string): Promise<TaxPayerInfoDto> {
        /* Preparando parámetros */
        const isForeigner = docType == DocTypeEnum.FOREIGNER;
        const params: InvoiceManualRncForeignerDTO = {
            [isForeigner ? 'foreignerId' : 'rnc']: doc,
        };

        /* Preparando solicitud */
        const endpointConfig = this.config.get('TAX_PAYER_ENDPOINT');
        const endpoint = `${endpointConfig}?${new URLSearchParams(params)}`;
        const token = await this.tokenManager.getToken();
        const taxPayerInfo: TaxPayerInfoDto = await firstValueFrom(
            this.httpService.get(endpoint, { headers: { token } })
                .pipe(map(({ status, statusText, data, }) => {
                    const respData = data || {};
                    this.logger.debug(`Info del Contribuyente (${status} ${statusText}): ${JSON.stringify(respData)}`);
                    /* Considera que la respuesta está encriptada si tiene estructura { data: string } */
                    if (typeof respData.data == 'string') {
                        return this.encryptor.decrypt(respData.data);
                    }
                    return respData;
                }))
        );
        /* Validando respuesta */
        if (!taxPayerInfo) return new TaxPayerInfoDto();
        return taxPayerInfo;
    }

    /**
     * Procesar respuesta del micro de encf
     */
    @OnEvent(OnEventEnum.MASTER_DATA_TC_RESPONSE)
    async processResponse(data){

        this.logger.log(`Lote del ms-encf recibido: ${data?.data?.lote}`);
        // Lote recibido
        const batchRepository = this.manager.getRepository(Batch);
        let batch = await batchRepository.findOne({
            select: ["id"],
            where: {
                name: data?.data?.lote
            }
        });

        if(!batch){
            return;
        }

        const affected = await batchRepository.update({id: batch.id}, {status: "processed"});
        if(affected.affected >= 1){
            const ecfs = data?.data?.encfs;
            const batchDataRepository = this.manager.getRepository(BatchData);
            for(let i = 0; i < ecfs.length; i++){
                // Si hubo un error
                if(ecfs[i]?.errorColeccion){
                    await batchDataRepository.update({numTxn: ecfs[i].dataEnviada.numTXN, batch:{id: batch.id}}, {response: ecfs[i], status: 'error'});
                }else{
                    await batchDataRepository.update({numTxn: ecfs[i].numTXN, batch:{id: batch.id}}, {response: ecfs[i], status: 'processed'});
                }
            }

            // Generar ECF
            await this.createNcfReceived({loteId: batch.id});
        }
    }

    /**
    * Creacion del ECF
    */
    async createNcfReceived ({loteId}: {loteId: number}){

        // Cargar registros del lote
        const batchDataRepository = this.manager.getRepository(BatchData);
        const data = await batchDataRepository.find({
            select: ["id", "masterDataTcId", "ecf", "response", "status"],
            where: {
                batch: {id: loteId}
            }
        });
        
        // Tipo de comprobantes
        const typeTaxReceiptRepository = this.manager.getRepository(TypeTaxReceipt);
        const typeTaxReceipt = await typeTaxReceiptRepository.find({
            select: ["id", "name", "type"],
            order:{
                id: "ASC"
            }
        });

        // Tipo de ingresos
        const typeOfIncomeRepository = this.manager.getRepository(TypeOfIncome);
        const typeOfIncome = await typeOfIncomeRepository.find({
            select: ["id", "type"],
            order:{
                id: "ASC"
            }
        });

        // Tracer
        const ecfTracerRepository = this.manager.getRepository(EcfTracer);
        const masterDataTcRepository = this.manager.getRepository(MasterDataTC);
        const ecfRepository = this.manager.getRepository(Ecf);

        const chunkSize = this.config.get('BATCH_RESPONSE_CHUNK_SIZE') || 1;
        const dataChunks = chunk(data, +chunkSize);
        for (let index = 0; index < dataChunks.length; index++) {
            const dataElements = dataChunks[index];
            const promises = dataElements.map(async (record: any) => {
                
                if(record.status == "error"){
                    await masterDataTcRepository.update({id: record.masterDataTcId, status: "pending"}, {status: "error"});
                }else{
                    const ecfToCreate = record.ecf;
                    const response = record.response;
                    const sequence = parseInt(response.encf.replace("E" + ecfToCreate.tipoeCF, ""));

                    // tracer
                    const ecfTracer = await ecfTracerRepository.save({
                        processedBy: "System",
                        secureCodeECF: response.codigoSeguridaDeCF,
                        signatureDate: response.fechaHoraFirma,
                        trackId: response.trackId,
                        meta: {
                            encf: response.encf,
                            url: response.qrUrl
                        }
                    });
                    // Fin tracer

                    const items = ecfToCreate.items.map((itm) => {
                        return {
                            itemName: itm.nombreItem,
                            billingIndicator: itm.indicadorFacturacion,
                            quantity: itm.cantidadItem,
                            amount: itm.precioUnitarioItem,
                            retainedVAT: itm.itbisRetenido,
                            economicActivityType: EconomicCategoryTypeEnum.Service
                        } as Partial<EcfItem>;
                    });

                    const ecfInfo = {
                        typeTaxReceipt: typeTaxReceipt.filter((itm) => itm.type == ecfToCreate.tipoeCF)[0],
                        seq: sequence,
                        docId: (ecfToCreate?.rncComprador) ? ecfToCreate.rncComprador : undefined,
                        foreignerId: (ecfToCreate?.identificadorExtranjero) ? ecfToCreate.identificadorExtranjero : undefined,
                        issuanceDate: ecfToCreate.fechaEmision,
                        paymentType: ecfToCreate.tipoPago,
                        typeOfIncome: typeOfIncome.filter((itm) => itm.type == ecfToCreate.tipoIngresos)[0],
                        businessName: ecfToCreate.razonSocialComprador,
                        taxableAmountIndicator: 0,
                        items,
                        tracer: {id: ecfTracer.id}
                    }
                    const ecf = await ecfRepository.save(ecfInfo);
                    await masterDataTcRepository.update({id:record.masterDataTcId, encfId: IsNull()}, {encfId: ecf.id, status: "processed"});
                }
            });
            await Promise.all(promises);
        }
    }

    /**
    * Libera el bloqueo de la tarea
    */
    protected async releaseLock(lockKey: string) {
        if (isNil(lockKey)){
        return;
        }

        await this.redisCli.releaseLock(lockKey);
    }

    // Delay antes de enviar a la cola
  private async wait(timeMin = 100, max = 200) {
    const time = +random(timeMin, max);
    await new Promise((resolve, _) => {
      setTimeout(() => {
        resolve(time);
      }, time);
    })
  };
}

type MasterDataTcDto = {
    id: number;
    transaction_type: number;
    description: string;
    amount: number;
    identification: string;
    identification_type: DocTypeEnum;
    client_name: string;
};
enum MasterDataTcStatusEnum {
    PENDING = 'pending',
    COMPLETED = 'completed',
    PROCESSING = 'processing',
    SENT = 'sent',
    PROCESSED = 'processed',
    ERROR = 'error'
    /* TODO: Considerar un estado para descartar (DISCARDED) */
};
enum DocTypeEnum {
    CEDULA = 1,
    RNC = 2,
    FOREIGNER = 3
};
