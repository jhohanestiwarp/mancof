import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { MainDto } from '../../common';

export class MasterDataTCDto extends MainDto {
  @ApiProperty({ nullable: true, description: 'Id del ecf' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 0 })
  encfId: number;

  @ApiProperty({ description: `Fecha de corte` })
  dueDate: Date;

  @ApiProperty({ description: `Número de cuenta` })
  @IsString()
  @MaxLength(19)
  accountNumber: string;

  @ApiProperty({ description: `Código del cliente` })
  @IsString()
  @MaxLength(19)
  clientCode: string;

  @ApiProperty({ description: `Exchange` })
  @IsNumber({ maxDecimalPlaces: 8 })
  exchange: number;

  @ApiProperty({ description: `Tipo de transacción` })
  @IsNumber({ maxDecimalPlaces: 0 })
  transactionType: number;

  @ApiProperty({ description: `Tipo de ingreso` })
  @IsNumber({ maxDecimalPlaces: 0 })
  incomeType: number;

  @ApiProperty({ description: `Descripción` })
  @IsString()
  @MaxLength(200)
  description: string;

  @ApiProperty({ description: `Cantidad` })
  @IsNumber({ maxDecimalPlaces: 2 })
  amount: number;

  @ApiProperty({ description: `Identificación` })
  @IsString()
  @MaxLength(19)
  identification: string;

  @ApiProperty({ description: `Tipo de identificación` })
  @IsNumber({ maxDecimalPlaces: 0 })
  identificationType: number;

  @ApiProperty({ description: `Nombre de cliente` })
  @IsString()
  @MaxLength(200)
  clientName: string;

  @ApiProperty({ default: 'loading', description: `Estado` })
  @IsString()
  @MaxLength(20)
  status: string;
}
