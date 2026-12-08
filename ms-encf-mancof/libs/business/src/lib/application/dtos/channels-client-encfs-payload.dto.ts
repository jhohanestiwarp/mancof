import { ApiProperty } from '@nestjs/swagger';
import { FORMAT_DATES, IsValidDRDoc } from '../../common';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class ChannelsClientEncfsPayloadHeader {
  @ApiProperty({ description: 'Usuario', example: 'johndoe' })
  @IsString()
  codigoUsuario: string;
}

export class ChannelsClientEncfsPayloadMetas {
  @ApiProperty({ description: 'GUID', example: '8f32b35c-dedc-4534-bab9-c8e84e4eb450', })
  @IsString()
  guid: string;

  @ApiProperty({ description: 'Nombre de la cola', example: 'GET_CLIENT_ENCFS_CHANNELS', })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Nombre de la aplicación', example: 'channels-encf-requester-by-events', })
  @IsString()
  application: string;

  @ApiProperty({ description: 'Fecha de consulta', example: 1699375295170 })
  @IsNumber()
  @IsPositive()
  timestamp: number;

}

export class ChannelsClientEncfsPayloadData {
  @ApiProperty({
    description: 'Documento del contribuyente (cédula/RNC)',
    example: '00114905656',
  })
  @IsString()
  identificacion?: string;

  @ApiProperty({ description: 'Fecha inicial', example: '2023-11-18' })
  @IsNotEmpty({ message: 'Fecha inicial es requerido' })
  @IsDateString({}, { message: `Fecha inicial debe tener el formato ${FORMAT_DATES.ISO}` })
  fechaInicial: string;

  @ApiProperty({ description: 'Fecha final', example: '2023-11-25' })
  @IsNotEmpty({ message: 'Fecha final es requerido' })
  @IsDateString({}, { message: `Fecha final debe tener el formato ${FORMAT_DATES.ISO}` })
  fechaFinal: string;

  @ApiProperty({ description: 'Número de página', example: 1 })
  @IsPositive()
  @IsNumber()
  @Min(1)
  numeroDePagina: number;

  @ApiProperty({ description: 'Registros por página', example: 10 })
  @IsPositive()
  @IsNumber()
  @Min(1)
  registrosPorPagina: number;
}

export class ChannelsClientEncfsPayload {
  @ApiProperty({ description: 'Encabezados' })
  headers: ChannelsClientEncfsPayloadHeader;

  @ApiProperty({ description: 'Metadatos' })
  _metas: ChannelsClientEncfsPayloadMetas;

  @ApiProperty({ description: 'Datos' })
  data: ChannelsClientEncfsPayloadData;
}
