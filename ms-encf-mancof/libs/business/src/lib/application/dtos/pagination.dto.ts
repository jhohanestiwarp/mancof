import { IsNumber, IsOptional, IsPositive, IsString, Min } from "class-validator";
import { IPaginationResponseType, IPaginationType, IResponseType } from "../../common";
import { ApiResponseProperty } from "@nestjs/swagger";

export class PaginationDto implements IPaginationType {

  @IsOptional()
  @IsPositive()
  @IsNumber()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  skip?: number;

  @IsOptional()
  @IsString()
  keyword?: string
}

export class ResponseDto<T> implements IResponseType<T> {
  @ApiResponseProperty({ type: Array<T> })
  result: Array<T>;

  @ApiResponseProperty({ type: Number })
  count: number;
}

export class PaginationResponseDto<T> extends ResponseDto<T> implements IPaginationResponseType<T> {
  @ApiResponseProperty({ type: Number })
  limit: number;

  @ApiResponseProperty({ type: Number })
  skip: number;
}
