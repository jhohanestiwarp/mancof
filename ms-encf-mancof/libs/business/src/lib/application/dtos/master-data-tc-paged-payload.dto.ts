import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  IsDateString,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';

export class MasterDataTCPagedPayloadDto {
  @ApiProperty({ description: 'Fecha de Inicio', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: 'Fecha de Fin', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ description: 'Nombre de Cliente', required: false })
  @IsOptional()
  @IsString()
  clientName?: string;

  @ApiProperty({ description: 'Documento', required: false })
  @IsOptional()
  @IsString()
  document?: string;

  @ApiProperty({ description: 'eNCF', required: false })
  @IsOptional()
  @IsString()
  encf?: string;

  @ApiProperty({ description: 'Where ({ "prop": any })', required: false })
  @IsOptional()
  @IsString()
  where?: string;

  @ApiProperty({
    description: 'Relations ({ "prop": boolean })',
    required: false,
  })
  @IsOptional()
  @IsString()
  relations?: string;

  /**
   * Numero de página
   *
   * El valor debe ser un número entero
   * El valor debe ser mayor que 0
   */
  @ApiProperty({
    type: Number,
    description: 'Número de página',
    example: 1,
    default: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'Número de página debe ser un número entero' })
  @IsPositive({ message: 'Número de página debe ser un número positivo' })
  skip: number;

  /**
   * Cantidad de elementos
   *
   * El valor debe ser un número entero
   * El valor debe ser mayor que 9
   */
  @ApiProperty({
    type: Number,
    description: 'Límite de página',
    example: 10,
    default: 10,
  })
  @Type(() => Number)
  @IsInt({ message: 'Límite de página debe ser un número entero' })
  @Min(10, { message: 'Límite de página debe ser mayor que 9' })
  limit: number;

  static new(payload: MasterDataTCPagedPayloadDto) {
    return Object.assign(new MasterDataTCPagedPayloadDto(), payload);
  }
}
