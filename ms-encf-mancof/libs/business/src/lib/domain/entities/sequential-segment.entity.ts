import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';
import { TypeTaxReceipt } from './type-tax-receipt.entity';
import Ecf from './ecf.entity';
import { FORMAT_DATES, NumericColumnTransformer } from '../../common';
import Sequential from './sequential.entity';

/**
 * Segmento de una secuencia asignada a un cliente
 */
@Entity()
export class SequentialSegment extends BaseEntity {
  
  @JoinColumn({ name: "sequential_id", foreignKeyConstraintName: "FK_segment_sequential_id" })
  @ManyToOne(() => Sequential)
  sequential: Sequential;
  
  @Column({ type: "varchar", length: 50, comment: "Sistema cliente que reservó el segmento"})
  systemClient: string;

  @Column({ type: 'int8', comment: "Número inicial del segmento", transformer: NumericColumnTransformer, })
  startValue: number;

  @Column({ type: 'int8', comment: "Número final del segmento", transformer: NumericColumnTransformer, })
  endValue: number;

}

export default SequentialSegment;
