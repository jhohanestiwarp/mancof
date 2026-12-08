import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumberString } from "class-validator";

export class ReportExistTaxReceiptTypeDto{

    @ApiProperty({ example: "31" })
    @IsNotEmpty({message: "Tipo de comprobante"})
    @IsNumberString()
    taxReceiptType: string;
  
    @ApiProperty({ example: "202310" })
    @IsNotEmpty({message: "Periodo"})
    @IsNumberString()
    period: string;
  }
  