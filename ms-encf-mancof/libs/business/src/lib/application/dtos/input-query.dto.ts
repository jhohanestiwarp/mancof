import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class InputQueryDto {
    
    @ApiProperty({ default: 1 })
    @IsNotEmpty({ message: "La data no puede estar vacia" })
    data: number;
}