import { BadRequestException, Injectable } from '@nestjs/common';
import {
  Between,
  EntityManager,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
  ViewColumn,
} from 'typeorm';
import {
  Ecf,
  EcfTracer,
  EcfTypeEnum,
  Sequential,
  SequentialCancellation,
  TypeTaxReceipt,
} from '../../domain';
import {
  IXmlEcfFactorySerializeResult,
  XmlEcfContextFactory,
} from '../factories';
import { ConfigService } from '@nestjs/config';
import { SequentialCancellationDto } from '../dtos';

@Injectable()
export class SequentialCancellationService {
  private readonly repo: Repository<SequentialCancellation>;
  private readonly ttrRepo: Repository<TypeTaxReceipt>;
  private readonly seqRepo: Repository<Sequential>;
  private readonly ecfRepo: Repository<Ecf>;
  private readonly tracerRepo: Repository<EcfTracer>;

  constructor(
    private readonly config: ConfigService,
    private readonly manager: EntityManager,
    private readonly xfactory: XmlEcfContextFactory,
  ) {
    this.repo = this.manager.getRepository(SequentialCancellation);
    this.ttrRepo = this.manager.getRepository(TypeTaxReceipt);
    this.seqRepo = this.manager.getRepository(Sequential);
    this.ecfRepo = this.manager.getRepository(Ecf);
    this.tracerRepo = this.manager.getRepository(EcfTracer);
  }



  async validateData(
    dtos: SequentialCancellationDto[],
    typeTaxReceiptMap: Record<number, TypeTaxReceipt>
  ): Promise<SequentialCancellationDto[]> {
    const typeName = (typeTaxReceiptId: number | string) => {
      const typeTaxReceipt = typeTaxReceiptMap[typeTaxReceiptId];
      return `Tipo ${typeTaxReceipt.type}-${typeTaxReceipt.name}`;
    };
    const strRange = (
      dto: SequentialCancellationDto | SequentialCancellation
    ) => `${String(dto.startSeq)}-${String(dto.endSeq)}`;

    for (const dto of dtos) {
      const typeTaxReceipt = typeTaxReceiptMap[dto.typeTaxReceiptId];
      // Valida la referencia al tipo sea de uno existente
      if (!typeTaxReceipt) {
        throw new BadRequestException(
          `Tipo de factura no encontrado (#${dto.typeTaxReceiptId})`
        );
      }

      // Valida que el rango de secuencia a cancelar sea correcto
      const start = dto.startSeq * 1;
      const end = dto.endSeq * 1;
      const isIntegerGTZero = (value) =>
        /^\d+$/.test(String(value)) && value > 0;
      if (!isIntegerGTZero(start) || !isIntegerGTZero(end) || end < start) {
        throw new BadRequestException(
          `Rango de secuencia no válido: ${typeName(
            dto.typeTaxReceiptId
          )} (${strRange(dto)})`
        );
      }
    }

    // Valida que no se anula un rango dos veces en la misma solicitud
    const tempDtos = [...dtos];
    while (tempDtos.length) {
      const dto = tempDtos.shift();
      const conflict = tempDtos.find(
        (c) =>
          c.typeTaxReceiptId == dto.typeTaxReceiptId &&
          c.startSeq <= dto.endSeq &&
          c.endSeq >= dto.startSeq
      );
      if (conflict) {
        throw new BadRequestException(
          `Conflicto en dos rangos de secuencias: ${typeName(
            dto.typeTaxReceiptId
          )} (${strRange(dto)}, ${strRange(conflict)})`
        );
      }
    }

    // Valida que no se cancela un rango ya cancelado
    const existingCancellations = await this.repo.find({
      select: {
        id: true,
        typeTaxReceiptId: true,
        startSeq: true,
        endSeq: true,
      },
      where: dtos.map((dto) => ({
        typeTaxReceiptId: dto.typeTaxReceiptId,
        startSeq: LessThanOrEqual(dto.endSeq),
        endSeq: MoreThanOrEqual(dto.startSeq),
      })),
      order: { typeTaxReceipt: { type: 'ASC' }, startSeq: 'ASC' },
    });
    if (existingCancellations.length) {
      const typeGroups = existingCancellations.groupBy(
        (e) => e.typeTaxReceiptId
      );
      const typeGroupMessages = Object.keys(typeGroups)
        .map((typeTaxReceiptId) => {
          const existingTypeGroup = typeGroups[typeTaxReceiptId]
            .map((existing) => `${strRange(existing)}`)
            .join(', ');
          return `${typeName(typeTaxReceiptId)} (${existingTypeGroup})`;
        })
        .join(', ');
      throw new BadRequestException(
        `Conflicto con rangos ya anulados: ${typeGroupMessages}`
      );
    }

    // Valida que los rangos estén dentro de secuencias aprobadas por la DGII
    const typeTaxReceiptIds = dtos
      .map((dto) => dto.typeTaxReceiptId)
      .distinct();
    const sequentials = await this.seqRepo.find({
      select: {
        id: true,
        min: true,
        max: true,
        typeTaxReceipt: { id: true, type: true, name: true },
      },
      where: { typeTaxReceipt: { id: In(typeTaxReceiptIds) } },
      order: { typeTaxReceipt: { type: 'ASC' }, min: 'ASC' },
    });
    const typeSequentialMap = sequentials.groupBy((s) => s.typeTaxReceipt.id);
    const typeSequentialSortedMap: {
      [k: number]: { min: Sequential[]; max: Sequential[] };
    } = {};
    Object.keys(typeSequentialMap).forEach((typeTaxReceiptId) => {
      typeSequentialSortedMap[typeTaxReceiptId] = {
        min: [...typeSequentialMap[typeTaxReceiptId]].sortBy('min'),
        max: [...typeSequentialMap[typeTaxReceiptId]].sortBy('max', true),
      };
    });
    const invalidRanges = dtos.filter((dto) => {
      const tempDto = { ...dto };
      const sortedMap = typeSequentialSortedMap[tempDto.typeTaxReceiptId];
      sortedMap.min.forEach((s) => {
        if (s.min <= tempDto.startSeq && tempDto.startSeq <= s.max)
          tempDto.startSeq = s.max + 1;
      });
      sortedMap.max.forEach((s) => {
        if (s.min <= tempDto.endSeq && tempDto.endSeq <= s.max)
          tempDto.endSeq = s.min - 1;
      });
      return tempDto.endSeq - tempDto.startSeq >= 0;
    });
    if (invalidRanges.length) {
      const typeGroups = invalidRanges.groupBy((iR) => iR.typeTaxReceiptId);
      const typeMessages = Object.keys(typeGroups)
        .map((typeTaxReceiptId) => {
          const invalidTypeRanges = typeGroups[typeTaxReceiptId]
            .map((iR) => strRange(iR))
            .join(', ');
          return `${typeName(typeTaxReceiptId)} (${invalidTypeRanges})`;
        })
        .join(', ');
      throw new BadRequestException(
        `Rangos fuera de secuencias aprobadas: ${typeMessages}`
      );
    }

    // Valida que no hay números de comprobantes asignados
    const assignedEncfs = await this.ecfRepo.find({
      select: {
        sequential: { typeTaxReceipt: { id: true, type: true, name: true } },
        seq: true,
      },
      where: dtos.map((dto) => ({
        sequential: { typeTaxReceipt: { id: dto.typeTaxReceiptId } },
        seq: Between(dto.startSeq, dto.endSeq),
      })),
      order: {
        sequential: { typeTaxReceipt: { type: 'ASC' } },
        seq: 'ASC',
      },
    });
    if (assignedEncfs.length) {
      const typeGroups = assignedEncfs.groupBy(
        (e) => e.sequential.typeTaxReceipt.type
      );
      const typeMessages = Object.keys(typeGroups)
        .map((typeTaxReceiptType) => {
          const assignedNumbers = typeGroups[typeTaxReceiptType]
            .map((e) => e.seq)
            // TODO: agrupar los números en rangos "X-Y" (https://stackoverflow.com/questions/29976532/how-to-transform-a-list-of-numbers-into-a-list-of-ranges-of-consecutive-numbers)
            .join(', ');
          const typeTaxReceipt =
            typeGroups[typeTaxReceiptType][0].sequential.typeTaxReceipt;
          return `Tipo ${typeTaxReceipt.type}-${typeTaxReceipt.name} (${assignedNumbers})`;
        })
        .join(', ');
      throw new BadRequestException(
        `Números de comprobantes en uso: ${typeMessages}`
      );
    }

    const cancellations = dtos.sortBy(['typeTaxReceiptId', 'startSeq']);
    return cancellations;
  }

  async getSendingData(
    pCancellations: SequentialCancellationDto[]
  ): Promise<AnulacionTag[][]> {
    // Consulta todos los tipos de facturas
    const typeTaxReceipts: TypeTaxReceipt[] = await this.ttrRepo.find();
    // Crea mapa de tipos de facturas para eficientizar las múltiples consultas por ID
    const typeTaxReceiptMap: Record<number, TypeTaxReceipt> =
      typeTaxReceipts.reduce((acc, el) => {
        acc[el.id] = el;
        return acc;
      }, {});

    // Valida los datos recibidos y los ordena
    const cancellations = await this.validateData(
      pCancellations,
      typeTaxReceiptMap
    );

    // Agrupa todas las anulaciones pendientes por tipo
    // respetando los límites de datos por solicitud de la DGII
    const SecuenciasTagMaxOcurrences = Number(
      this.config.get('DGII_ANECF_MAX_SECUENCIAS') || 10000
    );
    const anulaciones: AnulacionTag[] = [];
    const anulacionMap: Record<number, AnulacionTag> = {};
    for (let i = 0; i < cancellations.length; i++) {
      const cancellation = cancellations[i];
      let anulacion: AnulacionTag = anulacionMap[cancellation.typeTaxReceiptId];
      if (!anulacion) {
        // Crea nuevo grupo para otro tipo de factura o cuando el primero alcanzó el límite
        const typeTaxReceipt = typeTaxReceiptMap[cancellation.typeTaxReceiptId];
        anulacion = new AnulacionTag(
          anulaciones.length + 1,
          typeTaxReceipt.type
        );
        anulacionMap[cancellation.typeTaxReceiptId] = anulacion;
        anulaciones.push(anulacion);
      }
      anulacion.addSecuencia(cancellation);
      // No incluye más rangos del límite permitidp
      if (anulacion.size === SecuenciasTagMaxOcurrences) {
        anulacionMap[cancellation.typeTaxReceiptId] = undefined;
      }
    }

    // Prepara la cantidad de solicitudes para enviar todos los pendientes
    const AnulacionTagMaxOcurrences = Number(
      this.config.get('DGII_ANECF_MAX_ANULACION_TAG') || 10
    );
    const requestAnulaciones = anulaciones
      .groupsOfSize(AnulacionTagMaxOcurrences)
      .map((g) => g.map((a, idx) => (a.NoLinea = idx + 1) && a));
    return requestAnulaciones;
  }

  async getANECF(
    requestData: AnulacionTag[]
  ): Promise<IXmlEcfFactorySerializeResult> {
    const factory = await this.xfactory.getFactory(requestData, 'ANECF');
    const response = await factory.serialize();
    return response;
  }
}

export class SequentialCancellationPendingView {
  @ViewColumn()
  id: number;

  @ViewColumn()
  name: string;

  @ViewColumn()
  type: number;

  @ViewColumn()
  pending: number;
}

export class SecuenciaTag {
  SecuenciaeNCFDesde: string;
  SecuenciaeNCFHasta: string;
  constructor(SecuenciaeNCFDesde: string, SecuenciaeNCFHasta: string) {
    this.SecuenciaeNCFDesde = SecuenciaeNCFDesde;
    this.SecuenciaeNCFHasta = SecuenciaeNCFHasta;
  }
}

export class AnulacionTag {
  NoLinea: number;
  TipoeCF: EcfTypeEnum;
  Secuencias: Array<SecuenciaTag>;
  CantidadeNCFAnulados: number;

  constructor(
    NoLinea: number,
    TipoeCF: EcfTypeEnum,
    Secuencias: Array<SecuenciaTag> = [],
    CantidadeNCFAnulados: number = 0
  ) {
    this.NoLinea = NoLinea;
    this.TipoeCF = TipoeCF;
    this.Secuencias = Secuencias;
    this.CantidadeNCFAnulados = CantidadeNCFAnulados || 0;
  }
  get size(): number {
    return this.Secuencias.length;
  }
  addSecuencia(dto: SequentialCancellationDto) {
    const start = `E${this.TipoeCF}${String(dto.startSeq).padStart(10, '0')}`;
    const end = `E${this.TipoeCF}${String(dto.endSeq).padStart(10, '0')}`;
    this.Secuencias.push(new SecuenciaTag(start, end));
    this.CantidadeNCFAnulados += dto.endSeq - dto.endSeq + 1;
  }
}
