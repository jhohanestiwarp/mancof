import { EmailPayloadFactory } from "./payload-email.factory";

export type SequentialThresholdEmailTemplateData = {
  // aqui todos los campos necesarios
};

/**
 * @desc abstracción de la personalización de los mensajes a enviar mediante contactabilidad
 */
export class SequentialThresholdEmailPayloadFactory extends EmailPayloadFactory<SequentialThresholdEmailTemplateData> {

  constructor(
    data: SequentialThresholdEmailTemplateData, destinataries: string[]) {
    super("ECF_SECUENCIA_UMBRAL_MINIMO_PERFIL", "sequential-threshold", data, destinataries);

  }

  static new(data: SequentialThresholdEmailTemplateData, destinataries: string[]) {
    return new SequentialThresholdEmailPayloadFactory(data, destinataries);
  }
}
