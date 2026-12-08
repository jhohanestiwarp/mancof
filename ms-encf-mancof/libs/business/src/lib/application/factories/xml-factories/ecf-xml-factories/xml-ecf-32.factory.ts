import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IDetailsItems, IEncabezado, ITotales, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Factura de Consumo Electrónica
 */
export class XmlEcf32Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {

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

    const details = this.getFieldValueByPath<IDetailsItems[]>("DetallesItems");
    for (let index = 0; index < details.length; index++) {
      const detail = details[index];
      detail.Item.Retencion = undefined;
    }

    this.setFieldValueByPath("DetallesItems", details);

    this.removeFieldByPath([
      "Encabezado.IdDoc.FechaVencimientoSecuencia",
      "Encabezado.Totales.TotalITBISRetenido",
      "Encabezado.Totales.TotalITBISPercepcion",
    ]);
  }

  setTotalsAfterEvent(Totales: ITotales): void {
      delete Totales.TotalISRRetencion;
  }

  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }
}
