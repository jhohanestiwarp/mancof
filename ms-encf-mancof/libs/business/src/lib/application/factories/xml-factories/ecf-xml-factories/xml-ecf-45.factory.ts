import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IEncabezado, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Gubernamental Electrónico
 */
export class XmlEcf45Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {
  protected setFilename(): string {
    const { Emisor: { RNCEmisor }, IdDoc: { eNCF } } = this.getFieldValueByPath<IEncabezado>("Encabezado");
    const filename = `${RNCEmisor}${eNCF}`;
    return filename;
  }
  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }
  setCustomParts(): void {
    const items = this.getFieldValueByPath<[]>("DetallesItems");
    for (let index = 0; index < items.length; index++) {
      this.removeFieldByPath([`DetallesItems[${ index }].Item.Retencion`]);
    }
  }
}
