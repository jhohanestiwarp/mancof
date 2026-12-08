import { Column, Entity, Index, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common';
import Ecf from './ecf.entity';
import { TxnOperationModeEnum, EcfSupplyMethodEnum } from '../enum';

/**
 * Datos factura a generar para T24
 */
@Index(['externalClient', 'numTXN'], { unique: true })
@Entity()
export class ExternalClientInvoice extends BaseEntity {
  /**
   * Cliente externo que solicita la factura
   */
  @Column({
    type: 'text',
    comment: 'Cliente externo que solicita la factura',
  })
  externalClient!: "SAP" | "T24";

  /**
   * Número de Transacción
   */
  @Column({ type: "varchar", length: 50, comment: 'Número del Transación' })
  numTXN!: string;

  /**
   * Implica si el sistema manejara el inventario o no. Cuando es "Centralizado" el inventario es manejado por el conector y cuando es "Decentralizado" es manejado por el cliente.
   */
  @Column({ type: "enum", enum: EcfSupplyMethodEnum, comment: `Implica si el sistema manejara el inventario o no. Cuando es "Centralizado" el inventario es manejado por el conector y cuando es "Decentralizado" es manejado por el cliente.` })
  supplyMethod?: EcfSupplyMethodEnum;


  /**
   * Indica a encf si la operación sera integrada de manera inmediata o por lotes.
   */
  @Column({ type: "enum", enum: TxnOperationModeEnum, comment: `Indica a encf si la operación sera integrada de manera inmediata o por lotes.` })
  operationMode?: TxnOperationModeEnum;


  /**
   * Ecf que corresponde a la factura
   */
  @JoinColumn()
  @OneToOne(() => Ecf, { nullable: false, eager: true, cascade: true })
  ecf!: Ecf;
}
