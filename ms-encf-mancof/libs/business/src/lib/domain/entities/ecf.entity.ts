import { Entity, Column, ManyToOne, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common';
import { EcfStatusEnum } from '../enum/ecf-status.enum';
import { PaymentMethodInput } from '../types';
import CancellationType from './cancellation.type.entity';
import TypeOfIncome from './type-of-income.entity';
import { EcfItem } from './ecf-item.entity';
import { EcfTaxableAmountIndicatorEnum, PaymentTypeEnum } from '../enum';
import { Sequential } from './sequential.entity';
import EcfTracer from './ecf-tracer.entity';
import TypeTaxReceipt from './type-tax-receipt.entity';

/**
 * Encf generado por una factura
 */
@Index(['sequential', 'seq'], { unique: true })
@Entity({
  orderBy: {
    id: "DESC"
  }
})
export class Ecf extends BaseEntity {

  // Tipo de comprobante
  @Index()
  @JoinColumn({ name: "type_tax_receipt_id" })
  @ManyToOne(() => TypeTaxReceipt, { 
    nullable: false,
    eager: true
  })
  typeTaxReceipt?: TypeTaxReceipt;

  /**
   * Sequencia asignada
   */
  @Column({ comment: "Sequencia asignada" })
  seq!: number;

  /**
   * Documento del contribuyente (RNC/Cédula) / Comprador RNC
  */
  @Column({ length: 11, comment: "Documento del contribuyente (RNC/Cédula)", nullable: true })
  docId!: string;

  /**
   * Fecha de emisión del e-CF
   */
  @Column("date", { comment: `Fecha de emisión del e-CF` })
  issuanceDate!: Date;

  /**
   * Indicador Monto Gravado. Indica si en los item, el precio unitario se encuentra con ITBIS incluido
   */
  @Column({ type: "enum", enum: EcfTaxableAmountIndicatorEnum, default: EcfTaxableAmountIndicatorEnum.VatIncluded, comment: `Indicador Monto Gravado. Indica si en los item, el precio unitario se encuentra con ITBIS incluido` })
  taxableAmountIndicator?: EcfTaxableAmountIndicatorEnum;

  /**
   * Secuencial al que pertenece
  */
  @JoinColumn()
  @ManyToOne(() => Sequential, (sequential) => sequential.encfs, { eager: true, nullable: true })
  sequential!: Sequential;

  /**
   * todo: esto se va a cambiar a una mejora pendiente de una tabla de uno a mucho
   */
  /**
   * TrackId es un código que permite consultar el estado del ecf en la plataforma de la DGII
   *
   * Una vez enviado el ecf a la DGII, si este responde satisfactoriamente\
   * devolverá una serie alfanumérica que el receptor pueda consultar el ecf en la plataforma de la entidad tributaria.
  */
  //@Column({ nullable: true, comment: "TrackId" })
  trackId?: string;

  /*
    Indica que el ecf no ha sido anulado por otro comprobante fiscal
  */
  @Column({ name: 'is_active', type: "boolean", default: true, comment: "Indica que el ecf no ha sido anulado o cancelado por otro comprobante fiscal" })
  isActive: boolean = true;

  /**
   * Estado del comprobante
  */
  @Column({ type: "enum", enum: EcfStatusEnum, default: "generated", comment: "Estado del comprobante" })
  status: EcfStatusEnum = EcfStatusEnum.generated;

  /*
  Indica los diferentes metodos de pago en la que se pagará la factura
  */
  @Column(
    {
      type: 'jsonb',
      nullable: true,
      comment: "Forma de pago",
    }
  )
  paymentMethod?: PaymentMethodInput[];

  /**
 * Id del Tipo de cancelacion
 */
  @Column({ nullable: true, comment: "Id del Tipo de cancelacion" })
  cancellationTypeId?: number;

  @JoinColumn({ name: "cancellation_type_id" })
  @ManyToOne(() => CancellationType)
  cancellationType?: CancellationType;

  @Column({
    comment: 'Id Padre',
    name: 'parent_id',
    type: 'int',
    nullable: true,
  })
  parentId?: number;

  @ManyToOne(() => Ecf, (ecf) => ecf.children, { cascade: true })
  @JoinColumn({
    name: 'parent_id',
    foreignKeyConstraintName: 'FK_ecf_children_parent',
  })
  parent?: Ecf;

  @OneToMany(() => Ecf, (ecf) => ecf.parentId, {
    onDelete: 'CASCADE',
  })
  children?: Ecf[];

  /**
    * Tipo de ingreso
    */
  @JoinColumn()
  @ManyToOne(() => TypeOfIncome, { eager: true, nullable: true })
  typeOfIncome?: TypeOfIncome;

  /**
  * Nombre o Razón Social del comprador/contribuyente
  */
  @Column({ length: 100, comment: "Nombre o Razón Social del comprador/contribuyente", nullable: true })
  businessName?: string;


  /**
   * Detalle ítem del ecf
   */
  @OneToMany(() => EcfItem, (item) => item.ecf, {
    cascade: ["insert", "soft-remove"],
    eager: true
  })
  items: EcfItem[];


  /**
   * Tipo de Pago
   */
  @Column({ type: "enum", enum: PaymentTypeEnum, default: PaymentTypeEnum.Cash, comment: "Estado del comprobante" })
  paymentType: PaymentTypeEnum = PaymentTypeEnum.Cash;


  /**
   * Fecha Límite de Pago
   *
   * Solo para facturas a crédito. Condicional a que el tipo de pago sea a crédito.
   */
  @Column({ type: "date", nullable: true, comment: "Fecha Límite de Pago" })
  paymentDueDate?: Date;


  /**
   * Identificador Extranjero
   *
   * Corresponde al número de identificación cuando el comprador es extranjero y no tiene RNC/Cédula.
   */
  @Column({ length: 20, nullable: true, comment: "Identificador Extranjero" })
  foreignerId?: string;

  /**
   * Información de rastro (xml enviado a la dgii)
   */
  @JoinColumn({ name: "tracer_id" })
  @OneToOne(() => EcfTracer, { nullable: true, cascade: true })
  tracer?: EcfTracer;

  /**
   * El ecf se caracteriza por tener secuencias que inician con la serie E, seguido del tipo de e-CF y un secuencial de 10 dígitos.
   *
   * ej: E310000000001
   */
  public get encf(): string {
    const type = this.typeTaxReceipt.type;
    const seqStr = this.seq.toString().padStart(10, '0');
    return `E${type}${seqStr}`;
  }
}

export default Ecf;
