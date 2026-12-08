import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';
import { TypeTaxReceipt, EcfTracer } from './';
import { NumericColumnTransformer } from '../../common';

function isNullOrUndefined<T>(
  obj: T | null | undefined
): obj is null | undefined {
  return typeof obj === 'undefined' || obj === null;
}

/** Anulación de un segmento de la secuencia */
@Entity()
export class SequentialCancellation extends BaseEntity {
  @Column({
    type: 'int',
    name: 'type_tax_receipt_id',
    comment: 'Id del tipo de factura',
  })
  typeTaxReceiptId: number;

  @Column({
    type: 'int8',
    name: 'start_seq',
    comment: 'Número inicial del segmento',
    transformer: NumericColumnTransformer,
  })
  startSeq: number;

  @Column({
    type: 'int8',
    name: 'end_seq',
    comment: 'Número final del segmento',
    transformer: NumericColumnTransformer,
  })
  endSeq: number;

  @Column({
    type: 'int',
    name: 'ecf_tracer_id',
    comment: 'Id del registro padre en ecf_tracer',
    nullable: true,
  })
  tracerId?: number;

  @Column({
    type: 'text',
    name: 'comment',
    comment: 'Comentarios del usuario sobre la anulación',
    nullable: true,
  })
  comment?: string;

  @ManyToOne(() => TypeTaxReceipt)
  @JoinColumn({
    name: 'type_tax_receipt_id',
    foreignKeyConstraintName: 'FK_sequentialcancellation_typetaxreceipt',
  })
  typeTaxReceipt?: TypeTaxReceipt;

  @ManyToOne(() => EcfTracer)
  @JoinColumn({
    name: 'ecf_tracer_id',
    foreignKeyConstraintName: 'FK_sequentialcancellation_ecftracer',
  })
  tracer?: EcfTracer;
}

export default SequentialCancellation;
