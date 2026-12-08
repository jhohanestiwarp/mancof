import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { SequentialInputBaseDto } from "./sequential-input-base.dto";

export class SequentialCreateInputDto extends SequentialInputBaseDto {

  @ApiProperty({ default: 1 })
  @IsNotEmpty({ message: "Tipo comprobante electrónico es requerido" })
  typeTaxReceiptId: number;
}
