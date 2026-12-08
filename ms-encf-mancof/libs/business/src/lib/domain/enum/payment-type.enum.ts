
/**
 * Tipo de Pago \
 * Indica el tipo de pago del contribuyente.
 *
 * Nota: \
 * Las facturas por entrega gratuita (código 3), no son válidas para crédito fiscal.
 */
export enum PaymentTypeEnum {
  /**
   * Contado
   */
  Cash = 1,
  /**
   * Crédito
   */
  Credit = 2,
  /**
   * Gratuito
   */
  Free = 3
}
