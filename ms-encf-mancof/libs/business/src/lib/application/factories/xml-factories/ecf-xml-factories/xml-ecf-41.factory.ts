import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IEncabezado, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";

/**
 * Generador de xml para Compras Electrónico
 */
export class XmlEcf41Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {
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
      "Encabezado.IdDoc.TipoIngresos",
    ]);
  }
}
