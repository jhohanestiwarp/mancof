
/**
 * Indicador de Facturación
 *
 * Indica si el ítem es exento, si es gravado, o No facturable
 */
export enum BillingIndicatorEnum {
  /**
   * No facturable
   */
  Unbillable = 0,
  /**
   * Item gravado a ITBIS 18%
   */
  ApplicableVat = 1,

  /** ITBIS 3: ítem gravado a ITBIS tasa3 (16%) */
  ITBIS2 = 2,

  /** ITBIS 3: ítem gravado a ITBIS tasa3 (0%) */
  ITBIS3 = 3,

  /**
   * Exento
   */
  Exempted = 4
}
