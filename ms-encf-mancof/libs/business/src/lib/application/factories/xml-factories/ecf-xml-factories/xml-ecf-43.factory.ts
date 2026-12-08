import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IEncabezado, ITotales, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Gastos Menores Electrónico
 */
export class XmlEcf43Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {
  protected setFilename(): string {
    const { Emisor: { RNCEmisor }, IdDoc: { eNCF } } = this.getFieldValueByPath<IEncabezado>("Encabezado");
    const filename = `${RNCEmisor}${eNCF}`;
    return filename;
  }
  setCustomParts(): void {

    const MontoTotal = this.getFieldValueByPath<number>("Encabezado.Totales.MontoTotal");

    this.removeFieldByPath([
      "Encabezado.Comprador.RNCComprador",
      "Encabezado.Comprador.RazonSocialComprador",
    ], () => MontoTotal < this.K_250);

    this.removeFieldByPath([
      "Encabezado.IdDoc.IndicadorMontoGravado",
      "Encabezado.IdDoc.TipoIngresos",
      "Encabezado.IdDoc.TipoPago",
      "Encabezado.IdDoc.FechaLimitePago",
      "Encabezado.Comprador",
      "Encabezado.Totales.MontoGravadoTotal",
      "Encabezado.Totales.MontoGravadoI1",
      "Encabezado.Totales.ITBIS1",
      "Encabezado.Totales.TotalITBIS",
      "Encabezado.Totales.TotalITBIS1",
    ]);

    const items = this.getFieldValueByPath<[]>("DetallesItems");
    for (let index = 0; index < items.length; index++) {
      this.removeFieldByPath([`DetallesItems[${ index }].Item.Retencion`]);
    }
  }

  setTotalsAfterEvent(Totales: ITotales): void {
    delete Totales.TotalITBISRetenido;
    delete Totales.TotalISRRetencion;
}

  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }
}
