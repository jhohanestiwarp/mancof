import { Check, Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';
import Ecf from './ecf.entity';
import { InvoiceManualStatusType } from '../types/invoice-manual-status.type';

/**
 * Factura manual con comprobante fiscal electrónico
 */
@Entity()
export class InvoiceManual extends BaseEntity {

  /**
   * Nota
   */
  @Column({ length: 500, nullable: true, comment: "Nota" })
  note?: string;

  /**
   * Estado
   * @default "generated"
   */
  @Check(`status in ('generated','draft','needApproval')`)
  @Column({ type: "varchar", length: 20, comment: "Estado ('generated','draft','needApproval')", default: 'generated' })
  status: InvoiceManualStatusType = "generated";

  /**
   * Si issuanceDate.month < now.month necesita la autorización de un superior
  */
  @Column({ nullable: true, comment: "Si issuanceDate.month < now.month necesita la autorización de un superior" })
  authorizedBy?: string;

  /**
   * Ecf que corresponde a la factura
  */
  @JoinColumn()
  @OneToOne(() => Ecf, { nullable: false, eager: true, cascade: true })
  ecf!: Ecf;

  /**
   * Sucursal
   */
  @Column({ comment: "Sucursal" })
  branchCode: string;

  /**
   * Fecha de retención del e-CF (formato ISO)
   */
  @Column({ type: "date", nullable: true, comment: `Fecha de retención del e-CF (formato ISO)` })
  retentionDate?: Date;
}

export default InvoiceManual;
