import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  Ecf,
  EcfTracer,
  EcfView,
  InvoiceManual,
  Sequential,
  SequentialCancellation,
  SequentialSegment,
  SequentialView,
  TypeTaxReceipt,
} from '../entities';

import {
  Equal,
  FindManyOptions,
  IsNull,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { SequentialRepository } from './sequential.repository';
import { CONSTANT_ERRORS } from '../../common';
import { isNegative } from 'class-validator';

/**
 * Personalización/extension de Repository<Ecf>
 */
export const EcfRepository = {
  target: Ecf,

  /**
   * Este metodo hace un Find pero dentro de los criterios se establece por defecto seq: Not(LessThanOrEqual(0))
   */
  async many(
    this: Repository<Ecf>,
    options: FindManyOptions<Ecf>,
    includeAutorizable = false
  ) {
    const qb = ecfQueryBuilder.call(this, options, includeAutorizable);
    const records = await qb.getMany();

    return records;
  },
  /**
   * Este metodo hace un findAndCount pero dentro de los criterios se establece por defecto seq: Not(LessThanOrEqual(0))
   */
  async manyAndCount(
    this: Repository<Ecf>,
    options: FindManyOptions<Ecf>,
    includeAutorizable = false
  ) {
    const qb = ecfQueryBuilder.call(this, options, includeAutorizable);

    const records = qb.getManyAndCount();

    return records;
  },
  /**
   * Genera un ecf valido
   */
  async nextEcf(
    this: Repository<Ecf>,
    typeTaxReceiptId: number,
    type?: number,
    quantityToReserve?: number,
  ): Promise<Ecf> {
    // const seqRepo = this.manager
    //   .getRepository(Sequential)
    //   .extend(SequentialRepository);
    // const segmentRepo = this.manager.getRepository(SequentialSegment);

    return await nextEcfBody.call(this, /* seqRepo, segmentRepo, */ typeTaxReceiptId, type, quantityToReserve);
  },
  /**
   * Genera un ecf temporal valido
   */
  async nextEcfApprovable(this: Repository<Ecf>, typeTaxReceiptId: number) {
    const seqRepo = this.manager
      .getRepository(Sequential)
      .extend(SequentialRepository);

    return await nextEcfApprovableBody.call(this, seqRepo, typeTaxReceiptId);
  },

  /**
   * Validar si existen algún tipo de comprobante en especifico
   */
  async existTaxReceiptType(
    this: Repository<Ecf>,
    type: string,
    period: string
  ): Promise<boolean> {
    period = period.substring(0, 4) + '-' + period.substring(4, 6); // para adaptar la fecha a la que está almacenada en la db tipo varchar
    const existEcf = await this.createQueryBuilder('e')
      .innerJoin('e.sequential', 's')
      .innerJoin('s.typeTaxReceipt', 't')
      .where('t.type = :type', { type })
      .andWhere('e.issuance_date::text like :period', { period: `${period}%` })
      .getExists();

    return existEcf;
  },
  async getPaged(
    this: Repository<Ecf>,
    {
      skip,
      take,
      ...options
    }: Pick<FindManyOptions<Ecf>, 'skip' | 'take' | 'where' | 'order'>
  ): Promise<[EcfView[], number]> {
    options = Object.assign(options, {} as FindManyOptions<Ecf>);

    const qb = this.createQueryBuilder('e');

    const selectFields = [
      't.type AS type',
      't.name AS name',
      '"e__e_sequential".exp_date AS "expDate"',
      `${qb.alias}.id AS id`,
      `${qb.alias}.id AS e_id`,
      `${qb.alias}.seq AS seq`,
      `${qb.alias}.processed_at AS "processedAt"`,
      `${qb.alias}.sequential_id AS "sequentialId"`,
      `('E'::text || t.type::text) || lpad(${qb.alias}.seq::text, 10, '0'::text) AS eseq`,
      `${qb.alias}.doc_id AS "docId"`,
      `${qb.alias}.business_name as "businessName"`,
      `${qb.alias}."issuance_date" AS "issuanceDate"`,
      `${qb.alias}.is_active AS "isActive"`,
      `trunc(sum(ei.amount::numeric),2) "totalAmount"`,
      `trunc(sum(coalesce(ei.retained_vat,0)::numeric),2) "retainedVat"`,
      `case when ${qb.alias}.taxable_amount_indicator = '1' then
        round(sum(ei.amount::numeric)/((1+coalesce(ei.vat,1)::numeric))*coalesce(ei.vat,1)::numeric, 2)
       else
        trunc(sum(ei.amount::numeric),2)
       end as "chargedVat"`,
      `case when count(ei.id) > 1 then 'Multiple servicios/productos'
        else max(ei.item_name)
       end as concept`,
      `case when im.ecf_id is not null or im2.ecf_id is not null then 'SIGFAPAP'
       end as source`,
      `tracer.secure_code_ecf "secureCodeECF"`,
    ];

    qb.setFindOptions({
      ...options,
      loadEagerRelations: false,
    })
      .andWhere({ seq: MoreThan(0) })
      .select(selectFields);

    qb.innerJoin('e.items', 'ei')
      .innerJoin(
        TypeTaxReceipt,
        't',
        '"e__e_sequential".type_tax_receipt_id=t.id'
      )
      .leftJoin(InvoiceManual, 'im', `im.ecf_id = ${qb.alias}.id`)
      .leftJoin(InvoiceManual, 'im2', `im2.ecf_id = ${qb.alias}.parent_id`)
      .leftJoin(EcfTracer, 'tracer', `tracer.id = ${qb.alias}.tracer_id`)
      .groupBy(
        `
        t.type,
        t.name,
        "e__e_sequential".exp_date,
        ${qb.alias}.id,
        ${qb.alias}.processed_at,
        ${qb.alias}.sequential_id,
        ${qb.alias}.doc_id,
        ${qb.alias}.business_name,
        ${qb.alias}."issuance_date",
        ${qb.alias}.is_active,
        ${qb.alias}.seq,
        ei.vat,
        im.ecf_id,
        im2.ecf_id,
        tracer.secure_code_ecf
        `
      )
      .limit(take)
      .offset(skip);

    const result = await qb.getRawMany<EcfView>();
    const count = await qb.getCount();

    return [result, count];
  },
  /**
 * Obtiene el tracer correspondiente al ecf contenido en ecfIds
 */
  async getEcfTracer(
    this: Repository<Ecf>,
    ...ecfIds: number[]
  ) {

    const qb = this.createQueryBuilder("e");
    qb.innerJoinAndSelect("e.tracer", "et")
      .where("e.id IN (:...ecfIds)", { ecfIds });

    const records = (await qb.getMany()).flatMap(fp => ({ id: fp.id, tracers: fp.tracer }));

    return records;
  },
  async hasTracer(
    this: Repository<Ecf>,
    ecfId: number
  ) {

    const qb = this.manager.createQueryBuilder()
      .from(EcfTracer, "et")
      .innerJoin(Ecf, "e", "et.id = e.tracer_id")
      .where("e.id = :ecfId", { ecfId });

    const result = await qb.getExists();
    return result;
  },
};

/*


*/

export async function nextEcfApprovableBody(
  this: Repository<Ecf>,
  seqRepo: Repository<Sequential> & {
    getViewList(
      this: Repository<Sequential>,
      options?: {
        inAlert?: boolean;
        typeTaxReceiptId?: number;
        showNext?: boolean;
      }
    ): Promise<SequentialView[]>;
  },
  typeTaxReceiptId: number
) {

  const [view] = await seqRepo.getViewList({
    typeTaxReceiptId,
    showNext: true,
  });

  const ecfSeq = await this.findOne({
    relations: {
      sequential: {
        typeTaxReceipt: false,
      },
    },
    where: {
      sequential: {
        id: view.id,
      },
      seq: LessThan(0),
    },
    select: {
      id: true,
      seq: true,
    },
  });

  const curr = ecfSeq?.seq ?? view.min;

  let next = ((isNegative(curr) ? curr * -1 : curr) + 1) * -1;

  const sequential = await seqRepo.findOneBy({ id: view.id });
  const ecf = this.create({ seq: next, sequential });
  return ecf;
}

export async function nextEcfBody(
  this: Repository<Ecf>,
  // seqRepo: Repository<Sequential> & {
  //   getViewList(
  //     this: Repository<Sequential>,
  //     options?: {
  //       inAlert?: boolean;
  //       typeTaxReceiptId?: number;
  //       showNext?: boolean;
  //     }
  //   ): Promise<SequentialView[]>;
  // },
  // segmentRepo: Repository<SequentialSegment>,
  typeTaxReceiptId: number,
  type: number,
  quantityToReserve?: number,
): Promise<Ecf> {
  const startDate = Date.now();
  const seqRepo = this.manager.getRepository(Sequential).extend(SequentialRepository);

  const [view] = await seqRepo.getViewList({
    typeTaxReceiptId,
    showNext: true,
  });

  if (!view) {
    const ttr = await this.manager.getRepository(TypeTaxReceipt).findOne({
      where: {
        type,
      },
      select: {
        name: true,
      },
    });

    throw new BadRequestException(
      `${CONSTANT_ERRORS.SEQUENTIAL_IS_MISSING} (${ttr?.name || type || `#${typeTaxReceiptId}`})`
    );
  }
  
  const curr = Math.max(view.curr || 0, view.min - 1);
  let next = curr + 1;
  const segments = await this.manager.getRepository(SequentialSegment).find({ 
    where: { 
      sequential: { typeTaxReceipt: { id: typeTaxReceiptId } },
      endValue: MoreThanOrEqual(next),
    },
    order: { 
      sequential: { typeTaxReceipt: { type: 'ASC' }},
      startValue: 'ASC', 
    },
  });
  for (const segment of segments) {
    if (segment.startValue <= next && next <= segment.endValue) {
      next = segment.endValue + 1;
    }
  }

  const cancellations = await this.manager.getRepository(SequentialCancellation).find({ 
    where: { 
      typeTaxReceiptId,
      endSeq: MoreThanOrEqual(next), 
    },
    order: { 
      typeTaxReceipt: { type: 'ASC' }, 
      startSeq: 'ASC', 
    },
  });
  for (const cancellation of cancellations) {
    if (cancellation.startSeq <= next && next <= cancellation.endSeq) {
      next = cancellation.endSeq + 1;
    }
  }

  let sequential: Sequential;
  if (next + (quantityToReserve || 0) > view.max) {
    // TODO: se quedan sin asignar los últimos números de la secuencia si es menor a la 
    // cantidad a asignar y el sistema cliente crea comprobante de la siguiente secuencia.
    // Se puede solucionar enviando como respuesta una lista de segmentos: [ [10, 50], [80, 130] ]
    sequential = await seqRepo.findOne({
      where: {
        typeTaxReceipt: {
          id: typeTaxReceiptId,
        },
        min: MoreThanOrEqual(next),
        id: Not(Equal(view.id)),
      },
      relations: { typeTaxReceipt: true },
      order: { id: 'ASC' },
    });

    if (sequential) {
      next = sequential.min;
    } else {
      const error = {
        data: view,
        next,
        quantityToReserve,
        message: 'El secuencial es inválido (No está autorizado por la DGII)',
      };

      console.error(error);
      throw new NotFoundException(error, 'Secuencial inválido');
    }
  } else {
    sequential = await seqRepo.findOne({ 
      where: { id: view.id }, 
      relations: { typeTaxReceipt: true },
    });
  }

  const ecf = this.create({ seq: next, sequential });
  return ecf;
}

function ecfQueryBuilder(
  this: Repository<Ecf>,
  options: FindManyOptions<Ecf>,
  includeAutorizable: boolean = false
) {
  const qb = this.createQueryBuilder();

  qb.setFindOptions({
    ...options,
  });

  // no se deben considerar las secuencias temporales)
  if (includeAutorizable == false) {
    qb.andWhere({ seq: MoreThan(0) });
  }

  return qb;
}
