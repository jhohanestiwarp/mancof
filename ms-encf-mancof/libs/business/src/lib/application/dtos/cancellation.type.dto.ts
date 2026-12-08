import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString } from 'class-validator';
import { MainDto } from '../../common';

export class CancellationTypeDto extends MainDto {

  @ApiProperty({ description: "Detalle tipo de cancelacion", example: "Tipo cancelación 1", default: "Tipo cancelación 1" })
  @IsString()
  detail: string;

  @ApiProperty({ description: "Esta activo?" })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ description: "Código del tipo de anulación", example: 1, default: 1 })
  @IsString()
  type: number;

  @ApiProperty({ isArray: true, description: "Tipos de comprobantes a los cuales está relacionado", example: ["34"], default: ["34"] })
  @IsString()
  typeTaxReceiptType: string[];

}
