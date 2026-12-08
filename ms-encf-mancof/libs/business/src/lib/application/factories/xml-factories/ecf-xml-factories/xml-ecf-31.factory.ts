import { Ecf } from "libs/business/src/lib/domain";
import { IEncabezado, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Factura de Crédito Fiscal Electrónica
 */
export class XmlEcf31Factory extends XmlEcfTypeFactory {
  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }

  protected setFilename(): string {
    const { Emisor: { RNCEmisor }, IdDoc: { eNCF } } = this.getFieldValueByPath<IEncabezado>("Encabezado");
    const filename = `${RNCEmisor}${eNCF}`;
    return filename;
  }
}
