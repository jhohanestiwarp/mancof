import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional } from "class-validator";

export class CalculateVat{

  /**
   * Monto total (gravado con itbis)
   */
  @ApiProperty({ type: Number, description: "Monto total (gravado con itbis)" })
    @IsNumber()
    @Type(() => Number)
    amount: number;

  /**
   * Tasa de ITBIS. entre 0.01 y 0.99
   */
    @ApiProperty({type: Number, description: "ITBIS entre 0.01 y 0.99" })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    vat?: number;
}
