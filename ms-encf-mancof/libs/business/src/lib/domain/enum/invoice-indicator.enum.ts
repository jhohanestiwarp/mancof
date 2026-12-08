// a)Indicar si es valor
/*
Indica si el ítem es exento,
 si es gravado, o No facturable.,
  Indicará las distintas tasas: 
    0: No Facturable ITBIS 
    1: ítem gravado a ITBIS tasa1 (18%). ITBIS 
    2: ítem gravado a ITBIS tasa2 (16%). ITBIS 
    3: ítem gravado a ITBIS tasa3 (0%). 
    E: Exent
*/
export enum InvoiceIndicatorEnum {
  
  /**
   * No Facturable
   */
  NotBillable = 0,
  /**
   * ITBIS 1 (18%) 
   */
  ITBIS_1_18_PERCENT = 1,

  /**
   * ITBIS 2 (18%) 
   */
  ITBIS_2_16_PERCENT = 2,


    /**
   * ITBIS 3 (18%) 
   */
  ITBIS_3_0_PERCENT = 3,

  /**
   * Exento de ITBIS
   */
  Exempt = 4
}
