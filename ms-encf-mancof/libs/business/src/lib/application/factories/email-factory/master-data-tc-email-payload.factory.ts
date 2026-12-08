import { EmailPayloadFactory as EmailPayloadFactory } from "./payload-email.factory";

export type MasterDataTcEmailTemplateData = {};

/**
 * @desc abstracción de la personalización de los mensajes a enviar mediante contactabilidad
 */
export class MasterDataTcEmailPayloadFactory extends EmailPayloadFactory<MasterDataTcEmailTemplateData> {

  constructor(
    data: MasterDataTcEmailTemplateData, destinataries: string[]) {
    super("ENCF_MANCOF_PROCESAR_TC_PERFIL", "master-data-tc", data, destinataries);
  }
  
  static new(data: MasterDataTcEmailTemplateData, destinataries: string[]) {
    return new MasterDataTcEmailPayloadFactory(data, destinataries);
  }
}
