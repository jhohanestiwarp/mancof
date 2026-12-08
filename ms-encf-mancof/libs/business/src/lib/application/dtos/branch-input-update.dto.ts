import { ApiProperty } from "@nestjs/swagger";
import { InputBaseDto } from "../../common";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { BranchInputDto } from "./branch-input.dto";

/* 
  * Parametros de entrada requidos para la creación del mismo 
*/
export class BranchInputUpdateDto extends BranchInputDto{

  @ApiProperty({ example: 1 })
  @IsNotEmpty({message: "Id del registro"})
  @IsNumber()
  id: number;

}
