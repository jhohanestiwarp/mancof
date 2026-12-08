import { IsNumber, ValidatorConstraint, IsNotEmpty, IsDateString, ValidateIf, IsOptional } from "class-validator";
import { CustomValidate, FORMAT_DATES } from "../../common";
import { ApiProperty, ApiResponseProperty } from "@nestjs/swagger";
import { DateTime } from "luxon";

/**
 * Representa el record del itbis
 */
export class ITBISInputDto {
  @ApiProperty()
  @ApiResponseProperty()
  @IsOptional()
  @IsNumber()
  id?: number;

  /**
   * Valor que se asignará y representará al itbis
   */
  @ApiProperty({ example: .18, default: .18 })
  @CustomValidate(value => {
    if (value == undefined || +value < 0.00 || +value > 100) return false;

    if (+value > 0.99)
      return +value / 100 > 0.00;

    return +value > 0.00;
  }, { message: "Debe ingresar valores fraccionales (rango de 0 a 1) o porcentuales (rango de 0 a 100)" })
  @IsNumber()
  value!: any

  @ApiProperty({ description: "Fecha de vigencia provista por la DGII", example: DateTime.local().toISODate(), default: DateTime.local().toISODate() })
  @ValidateIf((o: ITBISInputDto) => o.id == undefined || o.id <= 0, { always: true })
  @IsNotEmpty({ message: "Fecha de vigencia es requerida" })
  @IsDateString({}, { message: `Fecha de vigencia debe estar en formato ISO (${FORMAT_DATES.ISO})` })
  effectiveDate!: string;
}
