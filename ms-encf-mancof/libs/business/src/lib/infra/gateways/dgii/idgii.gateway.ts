import { HttpService } from "@nestjs/axios";


export type EcfTokenType = {
  "token": string;
  /**
   * Fecha de expiración en formato iso date
   */
  "expira": string,
  /**
   * Fecha de expedito en formato iso date
   */
  "expedido": string;
}

export abstract class IDGIIGateway {
  constructor(protected readonly cli: HttpService) {

  }
  /**
   * Envio
   * de e-CF (ECF)
   * Nombre de archivo: RNCEmisor_e-NCF
   */
  abstract ecfSend(options: { xml: string, filename: string }): Promise<any>;
  /**
   * Envio de Recepción de resumen factura de consumo e-CF (RFCE)
   * Nombre de archivo: RNCEmisor_e-NCF
   */
  abstract ecfResume(options: { xml: string, filename: string }): Promise<any>;
  /**
   * Recepción de aprobación comercial (ACECF)
   * Nombre de archivo RNCCOmprador_e-NCF
   */
  abstract commercialApproval(options: { xml: string, filename: string }): Promise<any>;
  /**
   * Anulación de e-NCF (ANECF)
   * Nombre de archivo RNCEmisor_e-NCF
   */
  abstract sequenceOverride(options: { xml: string, filename: string }): Promise<any>;
  /**
   * Acuse de recibo (ARECF)
   * Nombre de archivo: RNCComprador_e-NCF
   * Tipo de comprobantes 32, 41, 43, 45, 46 y 47 no aplican para ser enviados a otro contribuyente.
   */
  abstract acknowledgmentReceipt(options: { xml: string, filename: string }): Promise<any>;
  /**
   * Servicio web responsable de retornar el estado de procesamiento o validez del e‐CF
   * tentativo enviado exclusivamente mediante el servicio web de recepción de e‐CF
   */
  abstract getTrackIdStatus({ trackId }: { trackId: string; }): Promise<any>;

  /**
   * Obtener el xml seed para firmar
   */
  abstract getEcfSeed(): Promise<any>;
  
  abstract signEcfSeedWithSeedXml(seedXml: string, xmlRoot: string, seedFilePath: any | undefined): Promise<any>;

  abstract getSeedToken(signedSeed: string): Promise<any>;
}
