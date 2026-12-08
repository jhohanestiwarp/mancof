import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IEncabezado, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Comprobante de Exportaciones Electrónico
 */
export class XmlEcf46Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {
  protected setFilename(): string {
    const { Emisor: { RNCEmisor }, IdDoc: { eNCF } } = this.getFieldValueByPath<IEncabezado>("Encabezado");
    const filename = `${RNCEmisor}${eNCF}`;
    return filename;
  }
  setCustomParts(): void {
    this.removeFieldByPath([
      "Encabezado.IdDoc.IndicadorMontoGravado",
      "Encabezado.Totales.MontoGravadoTotal",
      "Encabezado.Totales.MontoGravadoI1",
      "Encabezado.Totales.ITBIS1",
      "Encabezado.Totales.TotalITBIS1",
      "Encabezado.Totales.TotalITBIS",
      "Encabezado.Totales.MontoExento",
    ]);

    const items = this.getFieldValueByPath<[]>("DetallesItems");
    for (let index = 0; index < items.length; index++) {
      this.removeFieldByPath([`DetallesItems[${ index }].Item.Retencion`]);
    }
  }

  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }
}
