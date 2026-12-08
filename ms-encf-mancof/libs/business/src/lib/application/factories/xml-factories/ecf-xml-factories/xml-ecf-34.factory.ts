import { DateTime } from "luxon";
import { AddCustomPartsToEcfFactory, IEncabezado, IReferenceInformation, XmlEcfFactoryOptions, XmlEcfTypeFactory, } from "./xml-ecf-type.factory";
import { Ecf, FORMAT_DATES, getDate } from "@ms-encf-mancof/business";
import { BadRequestException } from "@nestjs/common";
import { isDateString } from "class-validator";

/**
 * Generador de xml para Nota de Crédito Electronica
 */
export class XmlEcf34Factory extends XmlEcfTypeFactory implements AddCustomPartsToEcfFactory {

  private creditNoteIndicator: number;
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
      throw new BadRequestException("Debe cargar el comprobante que está siendo afectado por la nota de crédito");

    if (ecf.cancellationType == null)
      throw new BadRequestException("Debe cargar el tipo de cancelación de este comprobante");

    this.creditNoteIndicator = this.getDays(ecf.parent.issuanceDate, ecf.issuanceDate) <= 30 ? 0 : 1;


    this.modicationCode = ecf.cancellationType.type;
    const issuanceDate = isDateString(ecf.parent.issuanceDate)
      ? ecf.parent.issuanceDate.toString() : ecf.parent.issuanceDate.toISOString();
    this.ncfDateModified = DateTime.fromISO(issuanceDate).toFormat(FORMAT_DATES.ES);
    this.ncfModified = ecf.parent.encf;
  }

  getDays(initialDate, finalDate): number {

    const startDate = getDate(initialDate).startOf("day");
    const endDate = getDate(finalDate).endOf("day");
    const { days } = endDate.diff(startDate, 'days').toObject();

    return Math.ceil(days);
  }

  setCustomParts(): void {

    this.removeFieldByPath([
      "Encabezado.IdDoc.FechaVencimientoSecuencia",
    ]);

    /**
     * Sólo para Notas de Crédito que no
     * tienen derecho a rebajar ITBIS. (Agregar en la 34Factory el
     * indicador (IndicadorNotaCredito) que tomará valor 1 si la fecha
     * es mayor a 30 días calendario de la emisión del e-CF afectado
    */

    this.setFieldValueByPath("Encabezado.IdDoc.IndicadorNotaCredito", this.creditNoteIndicator, ["eNCF"]);
  }

  setRefInfo(refInfo: IReferenceInformation): void {
    refInfo.CodigoModificacion = this.modicationCode;
    refInfo.FechaNCFModificado = this.ncfDateModified;
    refInfo.NCFModificado = this.ncfModified;
  }
}
