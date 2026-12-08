import { ApiProperty } from "@nestjs/swagger";
import { IsDate, IsDateString, IsNotEmpty, IsOptional, Min } from "class-validator";

import { FORMAT_DATES, InputBaseDto } from "../../common";
import { CustomValidate } from "../../common";
import { DateTime } from "luxon";
import { Sequential, TypeTaxReceipt } from "../../domain";

export class SequentialInputBaseDto extends InputBaseDto {
  @ApiProperty({ default: DateTime.local().plus({ months: 11 }).toISO() })
  @IsDateString({}, { message: `Fecha de expiración debe ser válida (${FORMAT_DATES.ISO})` })
  @CustomValidate((value) => {
    const result = value >= DateTime.local().toISO()
    return result;
  },{
      message: 'Fecha de expiración debe ser mayor/igual a la fecha actual'
  })
  @IsNotEmpty({ message: "Fecha de expiración es requerida" })
  expirationDate!: Date;

  @ApiProperty({ default: DateTime.local().toISO() })
  @IsDateString({}, { message: `Fecha de autorización debe ser válida (${FORMAT_DATES.ISO})` })
  @CustomValidate((value, obj: any) => value === undefined || value <= obj.expirationDate, {
    message: 'Fecha de autorización debe ser menor/igual a la fecha de expiración'
  })
  @IsOptional()
  authorizeDate!: Date;

  @ApiProperty({ default: 1 })
  @CustomValidate((value, obj: any) => value < obj.sequentialMax, { message: 'Secuencia inicial debe ser menor que la final' })
  @IsNotEmpty({ message: "Secuencia inicial es requerida" })
  @Min(1, { message: "Secuencia inicial no debe ser menor a 1" })
  sequentialMin: number;

  @ApiProperty({ default: 100 })
  @CustomValidate((value, obj: any) => value > obj.sequentialMin, { message: 'Secuencia final debe ser mayor que la inicial' })
  @IsNotEmpty({ message: "Secuencia máxima es requerida" })
  sequentialMax: number;

  @ApiProperty({ default: 1 })
  @IsNotEmpty({ message: "Tipo comprobante electrónico es requerido" })
  typeTaxReceiptId: number;

  toEntity(): Partial<Sequential> | { typeTaxReceipt: Partial<TypeTaxReceipt> } {
    const {
      expirationDate: expDate,
      authorizeDate: authDate,
      sequentialMin: min,
      sequentialMax: max,
      typeTaxReceiptId: id,
    } = this;

    const result = Object.assign(new Sequential(), {
      expDate,
      authDate,
      min,
      max,
      typeTaxReceipt: (id && {
        id
      }) ?? undefined,
    });
    return result;
  }
}
