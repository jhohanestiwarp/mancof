import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";
import { EcfTypeEnum } from "../../domain";

export class SequentialSegmentCreateDataDto {
  
  @ApiProperty({ type: String, maxLength: 50, example: 'T24' })
  @IsNotEmpty({ message: "La cantidad de números de comprobantes solicitados (cantidad) es requerida" })
  sistemaCliente: string;

  @ApiProperty({ example: 31, enum: EcfTypeEnum })
  @IsNotEmpty({ message: "El Tipo de Comprobante Electrónico (tipoEfc) es requerido" })
  tipoEfc: EcfTypeEnum;
  
  @ApiProperty({ example: 50, type: Number })
  @IsNotEmpty({ message: "La cantidad de números de comprobantes solicitados (cantidad) es requerida" })
  cantidad: number;
}
export class SequentialSegmentCreateHeaderDto {
  
  @ApiProperty({ example: 'myaduser' })
  @IsNotEmpty({ message: "El código de usuario (codeUser) es requerido" })
  codeUser: string;
}

export class SequentialSegmentCreatePayloadDto {

  @ApiProperty({ type: SequentialSegmentCreateHeaderDto })
  @IsNotEmpty({ message: 'headers es requerido' })
  headers: SequentialSegmentCreateHeaderDto;
  
  @ApiProperty({ type: SequentialSegmentCreateDataDto })
  @IsNotEmpty({ message: 'data es requerido' })
  data: SequentialSegmentCreateDataDto;
}
