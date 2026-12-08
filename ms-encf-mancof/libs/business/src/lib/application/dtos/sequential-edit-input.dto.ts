import { ApiHideProperty, ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber } from "class-validator";

import { SequentialInputBaseDto } from "./sequential-input-base.dto";
import { CustomValidate } from "../../common";

export class SequentialEditInputDto extends SequentialInputBaseDto {
  @ApiProperty({ default: 1, example: 1 })
  @IsNotEmpty()
  @IsNumber()
  id!: number;

  @ApiHideProperty()
  @CustomValidate((value) => (typeof value == "undefined"), { message: "Tipo comprobante electrónico no está permitido" })
  typeTaxReceiptId: number;
}
