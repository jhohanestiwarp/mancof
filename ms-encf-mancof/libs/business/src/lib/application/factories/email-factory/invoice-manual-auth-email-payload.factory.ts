import { EmailPayloadFactory as EmailPayloadFactory } from "./payload-email.factory";

export type InvoiceManualAuthEmailTemplateData = {
  dateTime?: string;
  issuanceDate: string;
  period: string;
  typeDocument: string;
  amount: number;
  itbis?: number;
  link: string;
  typeOfIncomeName: string;
  customerDocId: string;
};

/**
 * @desc abstracción de la personalización de los mensajes a enviar mediante contactabilidad
 */
export class InvoiceManualAuthEmailPayloadFactory extends EmailPayloadFactory<InvoiceManualAuthEmailTemplateData> {

  constructor(
    data: InvoiceManualAuthEmailTemplateData, destinataries: string[]) {
    super("PERIOD_ENCF_REQUIRE_APPROVAL", "invoice-manual-auth", data, destinataries);

    this.data.link = `/invoice-manual/authorize?data=${data.link}`;
  }

  static new(data: InvoiceManualAuthEmailTemplateData, destinataries: string[]) {
    return new InvoiceManualAuthEmailPayloadFactory(data, destinataries);
  }
}
