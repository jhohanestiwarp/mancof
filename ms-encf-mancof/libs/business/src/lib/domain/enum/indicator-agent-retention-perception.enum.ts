/**
 * Para Agentes de Retención o Percepción.
 *
 * Indica para cada transacción si es agente retenedor del producto
 * que está vendiendo o el servicio. Condicional a que exista retención
 * 
 * @Note: Actualmente el único valido es Retention. Todavía la percepción no entra en vigor
 */
export enum IndicatorAgentRetentionorPerceptionEnum {
  /**
   * RETENCION \
   * NOTA: - Actualmente el único valido es Retention. Todavía la percepción no entra en vigor
   */
  R = 1,
  /**
   * PERCEPCION
   */
  P = 2
}
