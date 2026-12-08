import { ApiProperty, ApiResponse } from "@nestjs/swagger";
import { SequentialDto } from "./sequential.dto";
import { IsArray } from "class-validator";

export class SequentialLogHistoryDto {

    @ApiProperty({
        type: [SequentialDto]
    })
    @IsArray()
    history: SequentialDto[];

    @ApiProperty()
    current: SequentialDto;

    @ApiProperty()
    holdOn: SequentialDto;
}