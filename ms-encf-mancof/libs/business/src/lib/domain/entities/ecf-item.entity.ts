import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common';
import Ecf from './ecf.entity';
import { BillingIndicatorEnum, EconomicCategoryTypeEnum } from '../enum';

/**
 * Detalle ítem del ecf
 */
@Entity()
export class EcfItem extends BaseEntity {
  /**
   * Nombre del producto o servicio
   */
  @Column({ length: 80, comment: "Nombre del producto o servicio" })
  itemName!: string;

  /**
   * Cantidad del ítem
   */
  @Column({ type: "numeric", precision: 18, scale: 2, comment: "Cantidad del ítem" })
  quantity: number = 1;

  /**
   * ITBIS retenido
  */
  @Column({ type: "decimal", precision: 16, scale: 3, nullable: true, comment: "ITBIS retenido" })
  retainedVAT?: number;

  /**
   * ITBIS aplicado, (ej: 0.18)
   */
  @Column({ type: "numeric", precision: 2, scale: 2, nullable: true, comment: "ITBIS aplicado, (ej: 0.18)" })
  vat?: number;

  /**
   * ISR retenido
  */
  @Column({ type: "decimal", precision: 16, scale: 2, nullable: true, comment: "ISR retenido" })
  retainedISR?: number;

  /**
   * Dato correspondiente al monto del ítem.
   *
   * nota: \
   * Campo: Monto Gravado ITBIS Tasa 1, columna validación
   * donde se hace mencion que este campo puede contener, como no el itbis gravado,
   * esto se define con el valor de IndicadorMontoGravado (para mas información leer documentación) - Formato Comprobante Fiscal Electrónico (e-CF) V1.0
   */
  @Column({ type: "numeric", precision: 20, scale: 4, comment: "Dato correspondiente al monto del ítem" })
  amount!: number;

  /**
   * Identifica si el ítem corresponde a Bien o Servicio
   */
  @Column({ type: "enum", enum: EconomicCategoryTypeEnum, default: EconomicCategoryTypeEnum.Service, comment: "Identifica si el ítem corresponde a Bien o Servicio" })
  economicActivityType: EconomicCategoryTypeEnum = EconomicCategoryTypeEnum.Service;

  /**
   * Indicador de Facturación
   */
  @Column({ type: "enum", enum: BillingIndicatorEnum, default: BillingIndicatorEnum.ApplicableVat, comment: "Indicador de Facturación" })
  billingIndicator: BillingIndicatorEnum = BillingIndicatorEnum.ApplicableVat;

  @JoinColumn()
  @ManyToOne(() => Ecf, (ecf) => ecf.items, { nullable: false })
  ecf!: Ecf;
}

export default EcfItem;
