import { BillingIndicatorEnum, Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IDetailsItems, IEncabezado, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";
import { BadRequestException } from "@nestjs/common";
import { CONSTANT_ERRORS } from "libs/business/src/lib/common";

/**
 * Generador de xml para Regímenes Especiales Electrónico
 */
export class XmlEcf44Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {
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
      "Encabezado.Totales.TotalITBIS",
      "Encabezado.Totales.TotalITBIS1",
      "Encabezado.Totales.TotalITBISRetenido",
    ]);

    const items = this.getFieldValueByPath<IDetailsItems[]>("DetallesItems");
    for (let index = 0; index < items.length; index++) {
      this.removeFieldByPath([`DetallesItems[${ index }].Item.Retencion`]);
    }
  }

  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }

  init(ecf: Ecf) {
    if (ecf.items.some(i => i.billingIndicator != BillingIndicatorEnum.Exempted))
      throw new BadRequestException(CONSTANT_ERRORS.SOME_ELECTRONIC_SPECIAL_REGIMES_ARE_INVALID)
  }
}
