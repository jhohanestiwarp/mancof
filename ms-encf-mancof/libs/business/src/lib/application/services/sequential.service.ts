import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { EventEmitter2, OnEvent } from "@nestjs/event-emitter";
import { CronNameEnum, OnEventEnum, Sequential, SequentialRepository, SequentialSegment, TypeTaxReceipt } from "../../domain";
import { Repository, EntityManager, Not, In, Equal, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { SequentialModuleElementsDto, SequentialCreateInputDto, SequentialDto, SequentialEditInputDto, SequentialSegmentCreatePayloadDto } from "../dtos";
import { CONSTANT_ERRORS, ElementNotFoundException, TypedClsStore } from "../../common";
import { SequentialThresholdEmailPayloadFactory } from "../factories";
import { ConfigService } from "@nestjs/config";
import { DateTime } from "luxon";
import { ClsService } from "nestjs-cls";
import { EcfService } from "./ecf.service";
import { SequentialSegmentReservedDto } from '../dtos/sequential-segment-reserved.dto';

/**
 * @desc Servicio que encapsula el manejo de las secuencias autorizada por la DGII
 */
@Injectable()
export class SequentialService {
  private readonly logger = new Logger(SequentialService.name);
  private repo: Repository<Sequential> & typeof SequentialRepository;
  private ttrRepo: Repository<TypeTaxReceipt>;
  private segmentRepo: Repository<SequentialSegment>;

  constructor(
    private readonly manager: EntityManager,
    private readonly config: ConfigService,
    private readonly ee: EventEmitter2,
    private readonly cls: ClsService<TypedClsStore>,
    private readonly ecfService: EcfService
  ) {
    this.repo = this.manager.getRepository(Sequential).extend(SequentialRepository);
    this.ttrRepo = this.manager.getRepository(TypeTaxReceipt);
    this.segmentRepo = this.manager.getRepository(SequentialSegment);
  }

  /**
   * @desc Todo los elementos para el modulo correspondiente al front end
   */
  async getModuleElements() {

    const sequentialList = (await this.repo.getViewList()).map((item) => SequentialDto.new(item));

    const typeTaxItems = await this.getTypeTaxReceiptItems("all");
    return {
      typeTaxItems,
      sequentialList,
    } as SequentialModuleElementsDto;
  }

  /**
   * @desc Lista de item de tipos de comprobantes
   * @param {'assigned' | 'unassigned' | 'all'} assigned default: unassigned \
   * Determina que registros estaran disponibles en la lista
   *
   * assigned: Tipos de comprobantes que tengan secuencias asignadas.\
   * unassigned: Tipos de comprobantes que no tengan secuencias asignadas.\
   * all: Todos los tipos de comprobantes que tengan o no secuencias asignadas.
   */
  async getTypeTaxReceiptItems(assigned: 'assigned' | 'unassigned' | 'all' = "unassigned") {

    const ttRepo = this.ttrRepo;

    // el set se comporta como una colección de valores únicos
    // si se establece a assigned, se buscará dentro de las
    // secuencias para extraer los tipos de comprobantes que ya están asignados
    // y pasarlo como condición en la búsqueda de tipos de comprobantes para que
    // no sean seleccionados
    let where = undefined;
    if (assigned != "all") {
      let ttrIds: number[] = [];

      ttrIds = [...(new Set((await this.repo.find())
        .map(ttr => ttr.typeTaxReceipt?.id)))];

      const dataIn = In(ttrIds); // trae los id de todos los tipos asignados

      where = {
        id: assigned == "unassigned" ? Not(dataIn) : dataIn
      };
    }

    const typeList = (await ttRepo.find({
      where,
      select: {
        id: true,
        name: true,
        type: true
      },
      order: {
        type: "asc"
      }
    }));

    const typeTaxItems = typeList.map(SequentialModuleElementsDto.new);
    return typeTaxItems;
  }

  /**
   * @desc Asigna un secuencial a un tipo de comprobante
   */
  async create(input: SequentialCreateInputDto) {

    let entity = this.repo.create(input.toEntity());

    /**
     * Validar que la secuencia minimo no sea igual o menor a la maxima ya registrada.
     */
    const validateSequence = await this.repo.validateMin({ typeTaxReceiptId: entity.typeTaxReceipt.id, min: entity.min })
    if (validateSequence) {

      throw new BadRequestException(
        {
          detail: "Secuencia mínima inválida",
          message: CONSTANT_ERRORS.SEQUENTIAL_RANGE_VALUES_INVALID
        }, "Secuencia mínima inválida"
      );
    }

    try {
      entity = await this.repo.save(entity);

      this.logger.log(`Secuencial ${entity.id} del tipo de comprobante ${entity.typeTaxReceipt.type}, ha sido agregado`);

    } catch ({ message, ...rest }) {
      const ttr = await this.ttrRepo.findOne({
        where: {
          id: Equal(input.typeTaxReceiptId)
        },
        select: {
          name: true,
          type: true
        }
      });

      throw new BadRequestException({
        detail: message, message:
          CONSTANT_ERRORS.DB_23505_ERROR.message.replace("@message", `la secuencia correspondiente al tipo de comprobante ${ttr.type} (${ttr.name})`)
      }, CONSTANT_ERRORS.DB_PERSISTENCE_FAILED.message);
    }
  }

  /**
 * @desc Actualiza un secuencial de un tipo de comprobante
 */
  async edit(input: SequentialEditInputDto): Promise<SequentialDto> {

    const repo = this.repo;
    const id: number = input.id;

    let view = await repo.getSeq(id);

    /**
     * Validar que la secuencia minimo no sea igual o menor a la maxima ya registrada diferente a la que se va a actualizar
     */
    const validateSequence = await this.repo.validateMinEdit({ id, typeTaxReceiptId: view.typeTaxReceiptId, min: input.sequentialMin });

    if (validateSequence) {

      throw new BadRequestException(
        {
          detail: "Secuencia mínima inválida",
          message: CONSTANT_ERRORS.SEQUENTIAL_RANGE_VALUES_INVALID
        }, "Secuencia mínima inválida"
      );
    }


    /**
     * No permir que se modifique la secuencia mínima
     */
    if (view.curr > 0 && view.min != input.sequentialMin) {
      throw new BadRequestException(CONSTANT_ERRORS.SEQUENTIAL_MIN_RANGE_VALUES_INVALID);
    }

    /*
    * No permitir que el maximo sea igual o menor a la secuencia actual
    */
    if (view.curr > 0 && input.sequentialMax <= view.curr) {
      throw new BadRequestException(CONSTANT_ERRORS.SEQUENTIAL_MAX_RANGE_VALUES_INVALID);
    }
    // /**
    //  * Si la secuencia ya ha sido consumida, no se puede actualizar la fecha a menor
    //  */
    // if (view.curr > 0 && (input.sequentialMin <= view.curr || input.sequentialMax < view.max)) {
    //   throw new BadRequestException(CONSTANT_ERRORS.SEQUENTIAL_RANGE_VALUES_INVALID);
    // }

    const entity = repo.create(input.toEntity());
    let entityToUpdate = await repo.findOne({ where: { id } });

    if (entityToUpdate == undefined) {
      throw new ElementNotFoundException(id);
    }

    Object.assign(entityToUpdate, entity);

    await repo.save(entityToUpdate);

    view = await repo.getSeq(id);


    this.logger.log(`Secuencial ${view.id} del tipo de comprobante ${view.type}, ha sido actualizado`, entity);

    return SequentialDto.new(view);
  }

  /**
   * @desc Historico de los comprobantes
   * LogHistory
   */
  async getLogHistory(id: number): Promise<{ history: SequentialDto[] | any[] }> {

    const history = (await this.repo.getViewHistory(id)).map((item) => SequentialDto.new(item));
    return { history };
  }

  /**
   * @desc Reserva un segmento de una secuencia a un sistema cliente
   */
  async reserveSegment(input: SequentialSegmentCreatePayloadDto) {
    let ttr: TypeTaxReceipt;
    try {
      const { sistemaCliente, tipoEfc, cantidad } = input.data;
      ttr = await this.ttrRepo.findOne({
        where: { type: tipoEfc }
      })
      const { seq, sequential, } = await this.ecfService.repo.nextEcf(ttr.id, ttr.type, cantidad);
      let newSegment = this.segmentRepo.create({ 
        sequential,
        systemClient: sistemaCliente,
        startValue: seq,
        // TODO: qué hacer cuando la siguiente secuencia es más pequeña que la cantidad a reservar?
        endValue: Math.min(seq + cantidad, sequential.max),
        processedBy: input.headers.codeUser,
      });
      newSegment = await this.segmentRepo.save(newSegment);
      this.logger.log(`Segmento #${newSegment.id} de la secuencia #${sequential.id} del tipo de comprobante ${ttr.type} ha sido agregado`);
      return new SequentialSegmentReservedDto('OK', newSegment.startValue, newSegment.endValue, []);
    } catch ({ message, ...rest }) {
      return new SequentialSegmentReservedDto('ERROR', null, null, [message]);
    }
  }

  /**
   * Notificaciones de secuencias
   */
  @OnEvent(OnEventEnum.SEQUENTIAL_NOTIFICATIONS)
  async notifications(options: { schedule?: CronNameEnum }) {
    try {
      let onThresholds = await this.onThreshold();

      switch (options.schedule) {
        case CronNameEnum.SCHEDULE_TASK_MANAGER_EVERY_30_SECONDS:
          onThresholds = onThresholds.filter(ot => ot.notifiedDate == undefined);
          break;

        case CronNameEnum.SCHEDULE_TASK_MANAGER_EVERY_DAY_AT_8AM:
          onThresholds = onThresholds.filter(ot => ot.notifiedDate != undefined && ot.notice == "alert-error");
          break;
        default:
      }

      if (!onThresholds || onThresholds?.length == 0) {
        return {};
      }

      const context = this.cls.get();
      const { identity = {} as any } = context ?? {};
      const currentUserEmail = identity.email ?? `${identity.username}@apap.com.do`;

      const email = this.config.get("TAX_MANAGEMENT_EMAIL") ?? currentUserEmail;

      const factory = SequentialThresholdEmailPayloadFactory.new({},
        [email]
      );
      const result = await this.ee.emitAsync(OnEventEnum.EMAIL_SEND, factory);

      if (typeof result == "undefined" || !(result.length > 0)) {
        return {};
      }

      const ids = onThresholds.map(ot => ot.id);
      const seqs = await this.repo.findBy({ id: In(ids) });
      seqs.forEach(s => s.thresholdNotifiedDate = DateTime.local().toJSDate())

      await this.repo.save(seqs).catch(error => {
        console.error('SequentialService save error:', error);
        this.logger.error(error.message);
      });

      return {
        onThresholds
      };
    } catch (error) {
      console.error('SequentialService try error:', error);
      this.logger.error(error);
    }
  }

  /**
   *  Obtener todos las secuencias que están dentro del umbral de notificación configurado
   */
  @OnEvent(OnEventEnum.SEQUENTIAL_ON_THRESHOLD)
  private async onThreshold() {
    const repo = this.repo;

    const seqList = await repo.getViewList({ inAlert: true });

    return seqList;
  }
}
