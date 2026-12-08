import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class EcfViewPayloadPaginatedDto {
  @ApiProperty({ description: 'Fecha de Inicio', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: 'Fecha Fin', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: 'RNC', required: false })
  @IsOptional()
  @IsString()
  rnc?: string;

  @ApiProperty({ description: 'Secuencia', required: false })
  @IsOptional()
  @IsString()
  eseq?: string;

  @ApiProperty({ description: 'Nombre', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Where (JSON)', required: false })
  @IsOptional()
  @IsString()
  where?: string;

  /**
   * Numero de pagina
   *
   * El valor debe ser un número entero\
   * El valor debe ser mayor que 0
   */
  @ApiProperty({ type: Number, description: "Numero de pagina", example: 1, default: 1 })
  @Type(() => Number)
  @IsInt({ message: 'Numero de pagina debe ser un número entero' })
  skip: number;

  /**
  * Cantidad de elementos
  *
  * El valor debe ser un número entero\
  * El valor debe ser mayor que 9
  */
  @ApiProperty({ type: Number, description: "Limite de pagina", example: 10, default: 10 })
  @Type(() => Number)
  @IsInt({ message: 'Limite de pagina debe ser un número entero' })
  @Min(10, { message: 'Limite de pagina debe ser mayor que 9' })
  limit: number;
}
