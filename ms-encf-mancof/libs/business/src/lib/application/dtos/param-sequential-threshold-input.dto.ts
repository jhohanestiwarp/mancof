import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, Max, Min } from "class-validator";

export class ParamSequentialThresholdInputDto {
  /**
  * Valor que se asignará y representará al threshold
  */
  @ApiProperty({ example: .80, default: 80, description: "Debe ingresar valores fraccionales (rango de 0 a 1) o porcentuales (rango de 0 a 100)" })
  @IsNumber()
  value!: any
}
