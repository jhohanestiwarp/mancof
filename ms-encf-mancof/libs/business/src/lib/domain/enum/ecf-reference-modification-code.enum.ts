/**
   * Código utilizado para indicar si el e-CF
    del comprobante fiscal modificado es con la finalidad de: \
    a) Anulación total\
    b) Corrección montos\
    c) Corrección Texto\
    d) Reemplazo NCF emitido en
    contingencia\
    e) Referenciar Factura de Consumo
    Electrónica.
   */
export enum EcfReferenceModificationCodeEnum {
  /**
   * (a) Anula el NCF modificado
   */
  a = 1,
  /**
   * (b) Corrige Texto del Comprobante Fiscal modificado
   */
  b = 2,
  /**
   * (c) Corrige montos del NCF modificado
   */
  c = 3,
  /**
   * (d) Reemplazo NCF emitido en contingencia
   */
  d = 4,
  /**
   * (e) Referencia Factura Consumo Electrónica.
   */
  e = 5
}
