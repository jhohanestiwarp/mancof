import { EcfDebitCreditNoteTypeEnum, EcfTypeEnum } from "@ms-encf-mancof/business";
import { ApiProperty, } from "@nestjs/swagger";
import { IsDateString, IsEnum, IsInt } from "class-validator";
import { DateTime } from "luxon";


/**
 * @desc Representación del payload para nota de debito o credito
 */
export class EcfDebitCreditNoteDto {
  /**
   * Id del ECF a Cancelar
   */
  @ApiProperty({ type: Number, description: "Id del ECF a Cancelar" })
  @IsInt({ message: "El valor debe ser un número entero" })
  ecfId: number;

  /**
   * Id del Tipo de Cancelacion
   */
  @ApiProperty({ type: Number, description: "Id del Tipo de Cancelacion" })
  @IsInt({ message: "El valor debe ser un número entero" })
  cancellationTypeId: number;

  /**
   * Fecha de emision
   */
  @ApiProperty({
    type: String,
    description: "Fecha de emision",
    example: DateTime.local().toISODate(),
    default: DateTime.local().toISODate(),
  })
  @IsDateString()
  issuanceDate: string = DateTime.local().toISODate();

  /**
   * Tipo de ecf a crear (nota de debito/credito)
   */
  @ApiProperty({
    enum: EcfDebitCreditNoteTypeEnum,
    description: "Tipo de ecf a crear (nota de debito/credito)",
    example: EcfTypeEnum.electronicCreditNote,
    default: EcfTypeEnum.electronicCreditNote,
  })
  @IsEnum(EcfTypeEnum)
  type?: EcfTypeEnum = EcfTypeEnum.electronicCreditNote;
}
