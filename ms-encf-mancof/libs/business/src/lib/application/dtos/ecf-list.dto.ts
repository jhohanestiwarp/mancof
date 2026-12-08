import { DateTime } from "luxon";
import { ApiProperty, ApiResponseProperty } from "@nestjs/swagger";
import { FORMAT_DATES } from "../../common";
import { EcfView } from "../../domain";

export class EcfListDto {

  @ApiProperty()
  @ApiResponseProperty()
  id: number;
  /**
   * ENCF
   */
  @ApiResponseProperty({ example: 'E310000000001' })
  @ApiProperty({ description: "ENCF" })
  docNum!: string;

  /**
   * Documento del contribuyente cedula/rnc
   */
  @ApiResponseProperty({ example: '00114905656' })
  @ApiProperty({ description: "Documento del contribuyente cédula/rnc" })
  docId!: string;

  /**
   * Nombre del contribuyente (razón social)
   */
  @ApiResponseProperty({ example: 'John Doe' })
  @ApiProperty({ description: "Nombre del contribuyente (razón social)" })
  taxPayerName: string;

  /**
   * Fecha de emision del ecf
  */
  @ApiResponseProperty({ example: DateTime.local().toISODate() })
  @ApiProperty({ description: "Fecha de emision del encf" })
  issuanceDate: string = DateTime.local().toFormat(`${FORMAT_DATES.ISO}`);

  /**
   * Periodo en que esta comprendida la fecha de emision del comprobante ecf
  */
  public get period(): string {
    const result = DateTime.fromISO(this.issuanceDate).toFormat("yyyyMM");
    return result;
  }

  /**
   * Valor de comprobante
  */
  @ApiResponseProperty({ type: Number, example: 10000 })
  @ApiProperty({ description: "Valor de documento" })
  totalAmount: number;

  /**
   * ITBIS facturado
  */
  @ApiResponseProperty({ type: Number, example: 1000 })
  @ApiProperty({ description: "ITBIS facturado" })
  chargedVAT: number;


  /**
   * Indica que el ecf no ha sido anulado por otro comprobante fiscal
   */
  @ApiResponseProperty({ type: Boolean, example: true })
  @ApiProperty({ description: "Indica que el ecf no ha sido anulado por otro comprobante fiscal" })
  isActive: boolean;

  /**
   * Encf que ha sido afectado por una nota de crédito
   */
  @ApiResponseProperty({ type: Boolean, example: true })
  @ApiProperty({ description: "Encf que ha sido afectado por una nota de crédito" })
  encfAffected: string;

  static new(view: EcfView) {
    const result = new EcfListDto();
    const issuanceDate = DateTime.fromJSDate(view.issuanceDate).toFormat(FORMAT_DATES.ES);

    Object.assign(result, {
      id: view.id,
      docId: view.docId,
      chargedVAT: view.chargedVat,
      totalAmount: view.totalAmount,
      docNum: view.eseq,
      taxPayerName: view.businessName,
      issuanceDate,
      isActive: view.isActive,
      encfAffected: view.encfAffected,
    });

    return result;
  }
}
