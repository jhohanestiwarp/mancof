import { ApiProperty } from "@nestjs/swagger";
import { PaymentMethodInput } from "../../domain";


export class PaymentMethodInputDto implements PaymentMethodInput {
  @ApiProperty({ type: Number, example: 1, default: 1, description: "Código valido por la DGII que representa el método de pago" })
  code: number;

  @ApiProperty({ type: Number, example: 200, default: 200, description: "Monto que se asignara al método de pago" })
  amount: number;
}
