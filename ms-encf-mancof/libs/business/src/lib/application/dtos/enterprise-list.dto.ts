import { ApiPropertyOptional, ApiResponseProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

export class EnterpriseTypeListDto{
  @ApiPropertyOptional()
  @ApiResponseProperty()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional()
  @ApiResponseProperty()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit?: number;

  @ApiPropertyOptional()
  @ApiResponseProperty()
  @IsOptional()
  @IsString()
  description?: string;

  constructor(page: number, limit: number, description: string){
    this.page = page || 1;
    this.limit = limit || 10;
    this.description = description;
  } 
}