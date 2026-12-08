import { ApiProperty } from "@nestjs/swagger";
import { InputBaseDto } from "../../common";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

/* 
  * Parametros de entrada requidos para la creación del mismo 
*/
export class BranchInputDto extends InputBaseDto {

  @ApiProperty({ example: "001" })
  @IsNotEmpty({message: "Código es requerido"})
  @IsString()
  code: string;

  @ApiProperty({ example: "10000122" })
  @IsOptional()
  @IsString()
  codeT24?: string;

  @ApiProperty({ example: "Nombre original" })
  @IsNotEmpty({message: "Nombre es requerido"})
  @IsString()
  name: string;

  @ApiProperty({ example: "Nombre personalizado" })
  @IsString()
  @IsOptional()
  tag?: string;
}
