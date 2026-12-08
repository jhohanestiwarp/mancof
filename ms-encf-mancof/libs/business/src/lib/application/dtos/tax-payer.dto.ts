import { ApiProperty } from '@nestjs/swagger';
import { FORMAT_DATES, MainDto } from '../../common';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class TaxPayerDto extends MainDto {

  @ApiProperty({ description: `Detalle del tipo de anulacion` })
  @IsString()
  documentNumber: string;

  @ApiProperty({ description: `Razón Social` })
  @IsString()
  legalName: string;

  @ApiProperty({ description: `Nombre Comercial` })
  @IsString()
  commercialName: string;

  @ApiProperty({ description: `Tipo de Empresa` })
  @IsNumber()
  @IsOptional()
  enterpriseTypeId?: number;

  @ApiProperty({ description: `Esta activo (Estado)?` })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ description: `Es de un Regimen Especial` })
  @IsBoolean()
  isSpecialRegime: boolean;

  @ApiProperty({ description: `Actividad Economica` })
  @IsNumber()
  @IsOptional()
  economicActivityId?: number;

  @ApiProperty({ description: `Telefono` })
  @IsString()
  phone: string;

  @ApiProperty({ description: `Ciudad` })
  @IsString()
  city: string;

  @ApiProperty({ description: `Sector o Distrito` })
  @IsString()
  district: string;

  @ApiProperty({ description: `Zona Postal` })
  @IsString()
  postZone: string;

  @ApiProperty({ description: `Urbanizacion` })
  @IsString()
  urbanization: string;

  @ApiProperty({ description: `Numero` })
  @IsString()
  number: string;

  @ApiProperty({ description: `Apartamento` })
  @IsString()
  apartment: string;

  @ApiProperty({ description: `Fecha de Constitución (${FORMAT_DATES.ISO})` })
  constitutionDate: Date;

  @ApiProperty({ description: `Dirección` })
  @IsString()
  address: string;
}
