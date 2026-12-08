import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEmpty,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import {
  EcfTypeEnum,
  SequentialCancellationStatusEnum,
  TypeTaxReceipt,
} from '../../domain';
import { MainDto } from '../../common';

export class SequentialCancellationDto extends MainDto {
  @ApiProperty({ description: 'ID del tipo de factura', example: 1 })
  @IsNumber({ maxDecimalPlaces: 0 })
  @IsPositive()
  typeTaxReceiptId: number;

  @ApiProperty({ description: 'Número de inicio de secuencia', example: 100 })
  @IsNumber({ maxDecimalPlaces: 0 })
  @IsPositive()
  startSeq: number;

  @ApiProperty({ description: 'Número de fin de secuencia', example: 200 })
  @IsNumber({ maxDecimalPlaces: 0 })
  @IsPositive()
  endSeq: number;

  @ApiProperty({
    description: 'Comentario del usuario sobre la anulación',
    example: 'comentario',
  })
  @IsString()
  @IsOptional()
  comment?: string;
}
