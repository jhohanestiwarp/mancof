import { ApiProperty, ApiResponseProperty } from "@nestjs/swagger";
import { InputBaseDto, PaginationBaseDto } from "../../common";

/* 
  * Parametros de entrada requidos para la creación del mismo 
*/
export class BranchListDto extends PaginationBaseDto{

  constructor(page, limit, keyWord){
    super()

    this.page = page || 1;
    this.limit = limit || 10;
    this.keyword = keyWord;
  }


}
