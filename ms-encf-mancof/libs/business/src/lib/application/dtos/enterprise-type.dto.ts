import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class EnterpriseTypeDto{
    @ApiProperty({ description: "Descripción de el tipo de empresa"})
    @IsNotEmpty()
    @IsString()
    @MinLength(1)
    @MaxLength(200)
    description: string
}