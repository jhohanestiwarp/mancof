import { ApiProperty, ApiPropertyOptional, ApiResponseProperty } from "@nestjs/swagger";
import { IsDate, IsNumber, IsOptional, IsString } from "class-validator";


export class MainDto {
  @IsNumber()
  @IsOptional()
  id?: number;

  @IsDate()
  @IsOptional()
  processedAt?: Date = new Date();
}


export abstract class InputBaseDto {
}

export class ItemBaseDto {
  @ApiPropertyOptional()
  @ApiResponseProperty()
  id?: string | number;

  @ApiPropertyOptional()
  @ApiResponseProperty()
  readonly metadata?: any;

  @ApiPropertyOptional()
  public readonly name?: string;

  constructor(id: number | string, name: string, metadata: any = undefined) {
    this.id = id;
    this.name = name;
    this.metadata = metadata;
  }
}

export class NameValueDto implements Omit<ItemBaseDto, "id"> {

  @ApiResponseProperty()
  public readonly value?: any;

  @ApiPropertyOptional()
  @ApiResponseProperty()
  readonly metadata?: any;

  @ApiPropertyOptional()
  public readonly name?: string;

  constructor(value: any, name: string, metadata: any = undefined) {
    this.value = value;
    this.name = name;
    this.metadata = metadata;
  }

  static new(value: any, name: string, metadata: any = undefined) {
    return new NameValueDto(value, name, metadata);
  }
}

export class PaginationBaseDto {

  @ApiPropertyOptional()
  @ApiResponseProperty()
  @IsOptional()
  @IsNumber()
  public page?: number;

  @ApiPropertyOptional()
  @ApiResponseProperty()
  @IsOptional()
  @IsNumber()
  public limit?: number;

  @ApiPropertyOptional()
  @ApiResponseProperty()
  @IsOptional()
  @IsString()
  public keyword?: string;

}


export class DeleteBaseDto{

  @ApiProperty()
  @IsNumber()
  id: number;
}
