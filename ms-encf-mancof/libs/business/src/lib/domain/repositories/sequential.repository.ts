import { Parameter, Sequential, SequentialView } from '../entities';

import { Repository, SelectQueryBuilder } from 'typeorm';

/**
 * Personalización/extension de Repository<Sequential>
 */
export const SequentialRepository = {
  target: Sequential,
  async getSeq(this: Repository<Sequential>, id: number) : Promise<SequentialView>{

    const db = dbSequence.call(this, { seqId: id });

    const sequential = (await db.getRawOne()) as SequentialView;

    return sequential;
  },
  async getViewList(this: Repository<Sequential>, options?: { inAlert?: boolean, typeTaxReceiptId?: number, showNext?: boolean }) {
    
    const qbBase = sequentialSelectQueryBuilder.call(this, options) as SelectQueryBuilder<Sequential>;
    qbBase.distinctOn([`"sm2".type`])

    let conditions = "true ";
    options?.typeTaxReceiptId && (conditions += `and view."typeTaxReceiptId" = ${options?.typeTaxReceiptId}`);
    options?.inAlert && (conditions += `and view.notice is not null`);

    const qb = this.manager.createQueryBuilder()
      .from(`(${qbBase.getQuery()})`, `view`)
      .where(conditions)

    const result = await qb.getRawMany<SequentialView>();

    return result;
  },
  async getViewHistory(this: Repository<Sequential>, sequentialId: number) {

    const qbId = this.createQueryBuilder("seq")

    const { typeTaxReceiptId = undefined } = await qbId
      .select(`${qbId.alias}.type_tax_receipt_id "typeTaxReceiptId"`)
      .where(`seq.id = :id`, { id: sequentialId })
      .getRawOne();

    const qb = sequentialSelectQueryBuilder.call(this) as SelectQueryBuilder<Sequential>;

    qb.where(`sm2.count_type > 1 and sm.seq IS NULL`)
    typeTaxReceiptId && (qb.andWhere(`ttr.id = :typeTaxReceiptId::numeric and seq.id <> :id`, { id: sequentialId, typeTaxReceiptId }));

    const result = await qb.getRawMany<SequentialView>();

    return result;
  },
  async history(this: Repository<Sequential>, typeTaxReceiptId: number, limit: number = 5){

    const db = dbSequence.call(this, {typeTaxReceiptId}, limit);

    const result = await db.getRawMany();
    const list = await Promise.all(result?.map((seq, indx) => {

      let status = ((seq.remainingDays < 1 || seq.remaining < 1) && indx != 0) ? "logHistory" : "current";
      if(status == 'current' && result.length > 1 && indx == 0 && seq.exists == false){
        status = 'hold';
      }
      if(status == 'logHistory' && result.length > 1 && indx == 1 && result[0].exists == false){
        status = 'current';
      }
      seq.status = status;
      return seq as SequentialView;
    }));

    return list;
  },
  async validateMin(this: Repository<Sequential>, {typeTaxReceiptId, min}: {typeTaxReceiptId: number, min: number}){

    return await this.createQueryBuilder("seq")
               .where("seq.type_tax_receipt_id = :typeTaxReceiptId", {typeTaxReceiptId})
               .andWhere("seq.max >= :min", {min})
               .getExists();
  },
  async validateMinEdit(this: Repository<Sequential>, {id, typeTaxReceiptId, min}: {id: number, typeTaxReceiptId: number, min: number}){

    return await this.createQueryBuilder("seq")
               .where("seq.type_tax_receipt_id = :typeTaxReceiptId", {typeTaxReceiptId})
               .andWhere("seq.max >= :min", {min})
               .andWhere("seq.id != :id", {id})
               .getExists();
  }
};

function dbSequence(this: Repository<Sequential>, {typeTaxReceiptId, seqId}: { typeTaxReceiptId?: number, seqId?:number }, limit: number = 2) {

  const db = this.createQueryBuilder('seq')
    .leftJoin('seq.encfs', 'ecf')
    .innerJoin('seq.typeTaxReceipt', 'ttr')
    .innerJoin(Parameter, "param", "(param.name::text = 'SEQUENTIAL_THRESHOLD'::text)")
    .groupBy("seq.id, ttr.type, ttr.name, param.value")
    .select([
      `"seq".id as id`,
      `CASE
          WHEN (date_part('day'::text, seq.exp_date - now()) + 1::double precision) <= 7::double precision OR
          round((COALESCE(max(ecf.seq), 0)::numeric / seq.max::numeric)::numeric, 2) >= (param.value::numeric + 0.15) THEN 'alert-error'::text
          WHEN round((COALESCE(max(ecf.seq), 0)::numeric / seq.max::numeric)::numeric, 2) >= param.value::numeric THEN 'alert-warn'::text
          ELSE NULL::text
      END AS "notice"`,
      `"seq".type_tax_receipt_id as "typeTaxReceiptId"`,
      `ttr.type::int as type`,
      `ttr.name as name`,
      `round(param.value::numeric * 100::numeric)::int AS threshold`,
      `"seq".min as min`,
      `"seq".max as max`,
      `"seq".max - seq.min + 1 AS range`,
      `case
        when COALESCE(max(ecf.seq), 0) = 0 then seq.min - 1
        else COALESCE(max(ecf.seq), 0)
      end
      AS curr`,
      `case
        when COALESCE(max(ecf.seq), 0) = 0 then (seq.max - seq.min) + 1
        else seq.max - max(ecf.seq)
      end as remaining`,
      `round(((seq.max - COALESCE(max(ecf.seq), 0))::numeric / seq.max::numeric) * 100, 2) as "remainingPercent"`,
      `round((COALESCE(max(ecf.seq), 0)::numeric / seq.max::numeric)::numeric * 100, 2) AS "consumedPercent"`,
      `to_char(seq.auth_date, 'YYYY-MM-DD'::text) AS auth`,
      `to_char(seq.exp_date, 'YYYY-MM-DD'::text) AS exp`,
      `"seq".exp_date - seq.auth_date + 1 AS "rangeDays"`,
      `date_part('day'::text, seq.exp_date - now()) + 1::double precision AS "remainingDays"`,
      `"seq".threshold_notified_date AS "notifiedDate"`,
      `"seq".processed_at AS "assgmntDate"`,
      `"seq".processed_by AS "processedBy"`,
      `case
        when max(ecf.seq) is not null then true
        else false
      end AS "exists"`
    ])
    .orderBy("seq.type_tax_receipt_id", "ASC")
    .addOrderBy("seq.id", "DESC")
    .limit(limit);

    if(typeTaxReceiptId){
      db.where("seq.type_tax_receipt_id = :typeTaxReceiptId", { typeTaxReceiptId: +typeTaxReceiptId })
    }

    if(seqId){
      db.where("seq.id = :id", {id: +seqId})
    }

    return db;
}

function sequentialSelectQueryBuilder(this: Repository<Sequential>, options?: {
  showNext: boolean;
}) {

  const seqMax = this.createQueryBuilder("seq")
    .select([
      `ttr.type as type`,
      `max(coalesce(ecf.seq, 0)::int) as seq`,
      `"seq".id as id`,
      `count(1) OVER (PARTITION BY ttr.type) count_type`,
    ])
    .leftJoin('seq.encfs', 'ecf', `ecf.seq > 0`)
    .innerJoin('seq.typeTaxReceipt', 'ttr')
    .groupBy(`
      ttr.type,
      "seq".id
    `)
    .orderBy("ttr.type", "ASC")
    .getQuery();

  const qbView = this.createQueryBuilder("seq");

  qbView.select([
    `"seq".id`,
    `
      CASE
        WHEN (
          date_part('day'::text, "seq".exp_date - now()) + 1::double precision
        ) <= 7::double precision
        OR round(
          (COALESCE(sm.seq, 0)::numeric / "seq".max::numeric)::numeric,
          2
        ) >= (param.value::numeric + 0.15) THEN 'alert-error'::text
        WHEN round(
          (COALESCE(sm.seq, 0)::numeric / "seq".max::numeric)::numeric,
          2
        ) >= param.value::numeric THEN 'alert-warn'::text
        ELSE NULL::text
      END AS notice`,
    `"seq".type_tax_receipt_id as "typeTaxReceiptId"`,
    `sm2.type as type`,
    `ttr.name as name`,
    `round(param.value::numeric * 100::numeric)::int AS threshold`,
    `"seq".min as min`,
    `"seq".max as max`,
    `"seq".max - "seq".min + 1 AS range`,
    `sm.seq curr`,
    `sm2.count_type > 1 as grouped`,
    `case
       when sm.seq is not null then true
       else false
       end AS exists`,
    `round(
        (
          ("seq".max - COALESCE(sm.seq, 0))::numeric / "seq".max::numeric
        ) * 100
       ) as "remainingPercent"
      `,
    `round(
        (
          COALESCE(sm.seq, 0)::numeric / "seq".max::numeric)::numeric * 100
        ) AS "consumedPercent"`,
    `to_char("seq".auth_date, 'YYYY-MM-DD'::text) AS auth`,
    `to_char("seq".exp_date, 'YYYY-MM-DD'::text) AS exp`,
    `"seq".exp_date - "seq".auth_date + 1 AS "rangeDays"`,
    `"seq".exp_date - current_date AS "remainingDays"`,
    `"seq".threshold_notified_date AS "notifiedDate"`,
    `"seq".processed_at AS "assgmntDate"`,
    `"seq".processed_by AS "processedBy"`
  ])
    .innerJoin('seq.typeTaxReceipt', 'ttr')
    .leftJoin(`(${seqMax})`, "sm", `"seq".id=sm.id and sm.seq>0`)
    .innerJoin(`(${seqMax})`, "sm2", `ttr.type="sm2".type`)
    .innerJoin(Parameter, "param", "(param.name='SEQUENTIAL_THRESHOLD')")
    .groupBy(`
      "seq".id,
      "sm2".type,
      ttr.name,
      param.value,
      sm.seq,
      "sm2".count_type
    `)
    .orderBy(`
    "sm2".type
    `)
    .addOrderBy(`case
      when coalesce(sm.seq, 0)::int ${options?.showNext == true ? "<" : "<="} seq.max then coalesce(sm.seq, 0)::int
    end`, "DESC", "NULLS LAST");

  return qbView;
}
