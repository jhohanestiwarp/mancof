import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class TestDgiiXMLDto {

    @ApiProperty({
        description: 'Encf, requerido en caso de ser formato e-CF',
    })
    @IsOptional()
    @IsString()
    encf: string;
}
