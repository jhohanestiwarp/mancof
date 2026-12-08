import { ApiProperty, ApiResponseProperty } from "@nestjs/swagger";
import { InputBaseDto } from "../../common";

/* 
  * Parametros de entrada requidos para la creación del mismo 
*/
export class BranchCreateResultDto {

  @ApiResponseProperty()
  msg: string;
}
