import { ApiProperty } from "@nestjs/swagger";
import { validate, IsArray, IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsString, Length, ValidateIf, ValidateNested, MaxLength, MinLength, IsNotEmpty } from "class-validator";
import { EcfIncomeTypeEnum, EcfSupplyMethodEnum, EcfTypeEnum, PaymentTypeEnum } from "../../domain";
import { BUYER_LEGAL_NAME_NOT_VALID, DOCUMENT_NOT_VALID, ECF_TYPE_NOT_VALID, ENCF_NOT_VALID_TO_SUPLLY_METHOD, EcfItemSAPDto, INCOMING_TYPE_NOT_VALID, ISSUANCE_DATE_NOT_VALID, IsValidDRDoc, NUMX_IS_EMPTY, PAYMENT_TYPE_NOT_VALID, SUPPLY_METHOD_NOT_VALID } from "@ms-encf-mancof/business";
import { Type } from "class-transformer";

export class EcfSAPDto {
    @ApiProperty()
    @IsOptional()
    @IsString()
    @Length(13, 13, { message: ENCF_NOT_VALID_TO_SUPLLY_METHOD })
    // @Length(13, 13, {message: ENCF_NOT_VALID_TO_SUPLLY_METHOD})
    // @ValidateIf(
    //   (obj) => obj.metodoAbastecimiento === EcfSupplyMethodEnum.Centralized,
    //   { message: ENCF_NOT_VALID_TO_SUPLLY_METHOD }
    // )
    encf: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty({message: NUMX_IS_EMPTY})
    numTXN: string;

    @ApiProperty()
    @IsEnum(EcfSupplyMethodEnum, { message: SUPPLY_METHOD_NOT_VALID})
    metodoAbastecimiento: EcfSupplyMethodEnum

    @ApiProperty()
    @IsNumber()
    @IsEnum(EcfTypeEnum, { message: ECF_TYPE_NOT_VALID })
    @Type(() => Number)
    tipoeCF: number

    @ApiProperty()
    @IsOptional()
    @IsString()
    @IsEnum(EcfIncomeTypeEnum, { message: INCOMING_TYPE_NOT_VALID })
    tipoIngresos: string

    @ApiProperty()
    @IsNumber()
    @IsEnum(PaymentTypeEnum, { message: PAYMENT_TYPE_NOT_VALID })
    @Type(() => Number)
    tipoPago: number

    @ApiProperty()
    @IsDateString({}, { message: ISSUANCE_DATE_NOT_VALID})
    fechaEmision: string

    @ApiProperty()
    @IsOptional()
    @IsString()
    @IsValidDRDoc()
    rncComprador?: string

    @ApiProperty()
    @IsOptional()
    @IsString()
    @Length(1, 20, { message: DOCUMENT_NOT_VALID })
    identificadorExtranjero?: string

    @ApiProperty()
    @IsOptional()
    @IsString()
    @Length(1, 150, { message: BUYER_LEGAL_NAME_NOT_VALID })
    razonSocialComprador?: string

    @ApiProperty()
    @IsOptional()
    @IsBoolean()
    indicadorMontoGravado: boolean

    @ApiProperty({type: () => [EcfItemSAPDto]})
    @IsArray()
    // @ValidateNested({ each: true })
    @Type(() => EcfItemSAPDto)
    items: EcfItemSAPDto[]


    /**
     * Valida los campos del DTO Externo ECF y sus Items
     * @returns string[] lista de errores de la validacion
     */
    public async getDtoErrors(): Promise<string[]>{
      var ecfDtoValidation = await validate(this);

      var errorColeccion: string[] = []
      ecfDtoValidation.forEach(element => {
        var errorsDescriptions = Object.values(element.constraints);
        errorsDescriptions.forEach(item => {
            errorColeccion.push(item) 
        });
      });

      for (let index = 0; index < this.items.length; index++) {
          var ecfItem = this.items[index];
          var ecfItemDtoValidation = await validate(ecfItem);

          ecfItemDtoValidation.forEach(element => {
            var errorsDescriptions = Object.values(element.constraints);
            errorsDescriptions.forEach(item => {
                errorColeccion.push(item) 
            });
          });
      }

      return errorColeccion;
    }
  }