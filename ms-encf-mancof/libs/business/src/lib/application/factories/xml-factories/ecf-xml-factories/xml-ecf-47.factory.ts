import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IEncabezado, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Comprobante para Pagos al Exterior Electrónico
 */
export class XmlEcf47Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {  
  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }

  protected setFilename(): string {
    const { Emisor: { RNCEmisor }, IdDoc: { eNCF } } = this.getFieldValueByPath<IEncabezado>("Encabezado");
    const filename = `${RNCEmisor}${eNCF}`;
    return filename;
  }

  setCustomParts(): void {
    this.removeFieldByPath([
      "Encabezado.IdDoc.IndicadorMontoGravado",
      "Encabezado.IdDoc.TipoIngresos",
      "Encabezado.IdDoc.FechaLimitePago",
      "Encabezado.IdDoc.TipoPago",
      "Encabezado.Comprador",
      "Encabezado.Totales.MontoGravadoTotal",
      "Encabezado.Totales.MontoGravadoI1",
      "Encabezado.Totales.ITBIS1",
      "Encabezado.Totales.TotalITBIS",
      "Encabezado.Totales.TotalITBIS1",
      "Encabezado.Totales.TotalITBISRetenido",
    ]);

    const items = this.getFieldValueByPath<[]>("DetallesItems");
    for (let index = 0; index < items.length; index++) {
      this.removeFieldByPath([`DetallesItems[${ index }].Item.Retencion.MontoITBISRetenido`]);
    }
  }
}
