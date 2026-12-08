import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';
import { TypeTaxReceipt } from './type-tax-receipt.entity';
import Ecf from './ecf.entity';
import { FORMAT_DATES } from '../../common';

/**
 * Secuencia autorizada por la DGII
 */
@Entity()
export class Sequential extends BaseEntity {
  /**
   * Secuencia inicial
   */
  @Column({ comment: "Secuencia inicial" })
  min!: number;
  /**
   * Secuencia final
   */
  @Column({ comment: "Secuencia final" })
  max!: number;
  /**
   * Fecha de expiración
   */
  @Column({
    type: "date",
    nullable: true,
    comment: `Fecha de expiración (${FORMAT_DATES.ISO})`
  })
  expDate?: Date;
  /**
   * Fecha de autorización
   */
  @Column({
    type: "date",
    comment: `Fecha de autorización (${FORMAT_DATES.ISO})`
  })
  authDate!: Date;

  /**
   * Tipo de comprobante
   */
  @JoinColumn()
  @ManyToOne(() => TypeTaxReceipt, { eager: true, nullable: false })
  typeTaxReceipt!: TypeTaxReceipt

  /**
   * Todos los ecf relacionados a la sequencia
   */
  @OneToMany(() => Ecf, (ecf) => ecf.sequential)
  encfs: Ecf[];

  /**
   * Fecha de notificación del Umbral mínimo. Se establece a traves de una tarea prograble desde el backend
   */
  @Column({ nullable: true, comment: "Fecha de notificación del Umbral mínimo. Se establece a través de una tarea programable desde el backend" })
  thresholdNotifiedDate?: Date;
}

export default Sequential;
