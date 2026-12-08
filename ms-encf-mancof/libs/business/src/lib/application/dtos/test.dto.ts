import { ApiProperty, ApiResponseProperty } from "@nestjs/swagger";
import { IsIn, IsString, ValidationOptions, registerDecorator } from "class-validator";

export class TestDto {

    @ApiProperty()
    @IsString()
    typeTaxReceipt: string;
}

export class UploadFileDto {
  @IsIn(['application/xml', 'text/xml'], { message: "Documento invalido" })
  mimetype: 'application/xml' | 'text/xml';

  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;
}
