import { Column, Entity } from "typeorm";
import { BaseEntity } from "../../common";

/**
 * Código utilizado para indicar si el e-CF
 * del comprobante fiscal modificado es
 * con la finalidad de:
 * a) Anulación total
 * b) Corrección montos
 * c) Corrección Texto
 * d) Reemplazo NCF emitido en contingencia
 * e) Referenciar Factura de Consumo Electrónica
 */
@Entity({
  orderBy: {
    id: "ASC"
  }
})
export class CancellationType extends BaseEntity {

  /**
   * Código del tipo de anulación
   */
  @Column({ unique: true, comment: `Código del tipo de anulación` })
  type: number;

  /**
   * Tipos de comprobantes a los cuales está relacionado
   *
   * Por defecto es null (aplica para todos)
   */
  @Column({ type: "text", array: true, nullable: true, comment: `Tipos de comprobantes a los cuales está relacionado` })
  typeTaxReceiptType: string[];

  /**
   * Detalle del tipo de anulación
   */
  @Column({ comment: `Detalle del tipo de anulación` })
  detail: string;


  @Column({ type: "boolean", default: true })
  isActive: boolean;
}

export default CancellationType;
