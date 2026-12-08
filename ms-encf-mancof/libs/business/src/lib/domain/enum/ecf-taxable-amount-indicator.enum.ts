
/**
 * Indicador Monto Gravado \
 * Indica si en la línea de detalle, el
 * monto se encuentra con ITBIS incluido
 * (impuestos adicionales no están incluidos
 *  en el precio del item).
 *
 * Condicional a que el bien o servicio sea gravado con ITBIS
 */
export enum EcfTaxableAmountIndicatorEnum {
  /**
   * ECFItem.amount no contiene itbis
   */
  VatNotIncluded = 0,
  /**
   * ECFItem.amount contiene itbis
   */
  VatIncluded = 1,
}
