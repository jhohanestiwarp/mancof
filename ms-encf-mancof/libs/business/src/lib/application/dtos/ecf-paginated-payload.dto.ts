import { DateTime } from "luxon";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Min } from "class-validator";
import { Transform, Type } from "class-transformer";


/**
 * @desc Representación del payload para el método que retorna EcfPaginatedlistDto[]
 */
export class EcfPaginatedPayloadDto {
  /**
   * Nombre o razón social debe ser cadena de caracteres
  */
  @IsOptional()
  @ApiPropertyOptional({ description: "Nombre o razón social debe ser cadena de caracteres", example: 'APAP' })
  @IsString({ message: "Nombre o razón social debe ser cadena de caracteres" })
  name?: string;
  /**
   * Numero documento (encf/cedula/rnc)
  */
  @IsOptional()
  @ApiPropertyOptional({ description: "Numero documento (encf/cédula/rnc)", example: '00114905656' })
  @IsString({ message: "Numero documento (encf/cédula/rnc) debe ser tipo alfanumérico" })
  docNum?: string;

  /**
   * Rango from de fechas (formato ISO)
  */
  @ApiPropertyOptional({ description: "Rango from de fechas", example: DateTime.local().toISODate() })
  @IsOptional()
  @IsDateString()
  from?: string;

  /**
  * Rango to de fechas (formato ISO)
  */
  @ApiPropertyOptional({ description: "Rango to de fechas", example: DateTime.local().toISODate() })
  @IsOptional()
  @IsDateString()
  to?: string;

  /**
   * Numero de pagina
   *
   * El valor debe ser un número entero\
   * El valor debe ser mayor que 0
   */
  @ApiProperty({ type: Number, description: "Numero de pagina", example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'El page debe ser un número entero' })
  @Min(1, { message: 'El page debe ser mayor que 0' })
  page: number;

  /**
   * Cantidad de elementos
   *
   * El valor debe ser un número entero\
   * El valor debe ser mayor que 9
   */
  @ApiProperty({ type: Number, description: "Cantidad de pagina", example: 10 })
  @Type(() => Number)
  @IsInt({ message: 'El limit debe ser un número entero' })
  @Min(1, { message: 'El limit debe ser mayor que 0' })
  limit: number;

  /**
   * Id de tipo de comprobante
   */
  @Type(() => Number)
  @IsOptional()
  @ApiPropertyOptional({ description: "Id de tipo de comprobante", example: 1 })
  @IsInt({ message: "Id de tipo de comprobante debe ser tipo entero" })
  typeTaxReceiptId?: number;


  /**
   * Solo activos
   */
  @Transform((opts) => {
    if (typeof opts.value == "boolean") {
      return opts.value;
    }

    return opts.value == 'true';
  })
  @IsOptional()
  @ApiPropertyOptional({ description: "Solo activos", example: undefined })
  @IsBoolean({ message: "Solo activos deben ser booleano" })
  onlyActives?: boolean;

  /**
 * Carga de encf afectados
 */
  @Transform((opts) => {
    if (typeof opts.value == "boolean") {
      return opts.value;
    }

    return opts.value == 'true';
  })
  @IsOptional()
  @ApiPropertyOptional({ description: "Carga el id y el encf afectado por una nota de crédito", example: undefined })
  @IsBoolean({ message: "Carga de encf afectados deben ser booleano" })
  loadEncfAffected?: boolean;

}
