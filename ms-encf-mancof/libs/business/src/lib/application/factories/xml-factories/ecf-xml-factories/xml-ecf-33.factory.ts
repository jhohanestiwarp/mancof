import { Ecf } from "libs/business/src/lib/domain";
import { AddCustomPartsToEcfFactory, IEncabezado, IReferenceInformation, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";
import { BadRequestException } from "@nestjs/common";
import { isDateString } from "class-validator";
import { DateTime } from "luxon";
import { FORMAT_DATES } from "../../../../common";

/**
 * Generador de xml para Nota de Débito Electrónica
 */
export class XmlEcf33Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {
  private modicationCode: number;
  private ncfDateModified: string;
  private ncfModified: string;

  constructor(options: XmlEcfFactoryOptions, ecf: Ecf) {
    super(options, ecf);
  }

  protected setFilename(): string {
    const { Emisor: { RNCEmisor }, IdDoc: { eNCF } } = this.getFieldValueByPath<IEncabezado>("Encabezado");
    const filename = `${RNCEmisor}${eNCF}`;
    return filename;
  }

  init(ecf: Ecf) {
    if (ecf.parent == null)
      throw new BadRequestException("Debe cargar el comprobante que está siendo afectado por la nota de débito");

    if (ecf.cancellationType == null)
      throw new BadRequestException("Debe cargar el tipo de cancelación de este comprobante");

    this.modicationCode = ecf.cancellationType.type;
    const issuanceDate = isDateString(ecf.parent.issuanceDate)
      ? ecf.parent.issuanceDate.toString() : ecf.parent.issuanceDate.toISOString();
    this.ncfDateModified = DateTime.fromISO(issuanceDate).toFormat(FORMAT_DATES.ES);
    this.ncfModified = ecf.parent.encf;
  }

  setRefInfo(refInfo: IReferenceInformation): void {
    refInfo.CodigoModificacion = this.modicationCode;
    refInfo.FechaNCFModificado = this.ncfDateModified;
    refInfo.NCFModificado = this.ncfModified;
  }
}
