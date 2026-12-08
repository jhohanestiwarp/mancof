import { Column } from "typeorm";
import { BaseEntity } from "../../common";
import { EcfReferenceModificationCodeEnum } from "../enum";


/**
 * @todo ESTA PENDIENTE
 * @desc Información de referencia
 *
 *  Se indica la información del comprobante fiscal electrónico modificado por la nota de crédito o débito electrónica emitida o reemplazado por el e-CF emitido.
 */
export class EcfReference extends BaseEntity {

  ecfId: number;
  ecfIdModified: number;
  /**
   * Describir los datos modificados o la razón de la emisión de la Nota de Crédito o Débito Electrónica.
   */
  @Column({
    nullable: true,
    length: 90,
    comment: `Describir los datos modificados o la razón de la emisión de la Nota de Crédito o Débito Electrónica.`
  })
  modificationReason: string;

  /**
   * Código utilizado para indicar si el e-CF
    del comprobante fiscal modificado es con la finalidad de: \
    a) Anulación total\
    b) Corrección montos\
    c) Corrección Texto\
    d) Reemplazo NCF emitido en
    contingencia\
    e) Referenciar Factura de Consumo
    Electrónica.\
    a), b) y c) solo aplican para Nota de
    Crédito o Débito Electrónica.\
    Condicional a que el código de modificación sea igual a 4.
   */
  @Column({
    nullable: true,
    precision: 1,
    enum: EcfReferenceModificationCodeEnum,
    type: "enum",
    comment: `Código utilizado para indicar si el e -CF del comprobante fiscal modificado es con la finalidad de: a) Anulación total b) Corrección montos c) Corrección Texto d) Reemplazo NCF emitido en contingencia e) Referenciar Factura de Consumo Electrónica . a), b) y c) solo aplican para Nota de Crédito o Débito Electrónica. Condicional a que el código de modificación sea igual a 4.`
  })
  modificationCode: EcfReferenceModificationCodeEnum
}

export default EcfReference;
