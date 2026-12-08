
/**
 * Descomposicion del monto total
 * @param {number} amount - Monto total con itbis gravado
 * @param {number} vatRate - La tasa de impuesto sobre el valor agregado (ITBIS). ej: 0.18
 * @param {number} quantity - Cantidad de items, esto es para obtener un precio unitario, default:1
 * @returns {Object}
 *   - chargedVAT: Monto del itbis aplicado. chargedVAT = amount - subtotal
 *   - subTotal:   Monto del articulo sin itbis. subtotal = (quantity * unitprice)
 *   - unitPrice:  Precio unitario. unitPrice = subTotal / quantity
 */
export const breakDownAmount = (amount: number, vatRate: number, quantity = 1) => {

  vatRate = +vatRate + 1; // se le suma uno al decimal existente, ej: 0.18 + 1 = 1.18
  let subTotal = +((+amount) / vatRate).toFixed(2); // monto del articulo sin itbis
  const chargedVAT = +(+amount - subTotal).toFixed(2); // monto del itbis aplicado a subTotal

  /**
   * Obtenemos el subTotal exacto.
   * ex: subtotal = 10000-(10000 / 1.18)
   *     subtotal = amount-(amount/chargedVAT)
   */
  subTotal = +(+amount - chargedVAT).toFixed(2);
  const unitPrice = subTotal / +quantity;

  return {
    /**
     * Monto del itbis aplicado. chargedVAT = amount - subtotal
     */
    chargedVAT,
    /**
     * Monto del articulo sin itbis. subtotal = (quantity * unitprice)
     */
    subTotal,
    /**
     * Precio unitario. unitPrice = subTotal / quantity
     */
    unitPrice
  };
}
