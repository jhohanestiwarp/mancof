import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNumber, IsOptional, MaxLength, Min } from "class-validator";
import { BillingIndicatorEnum, EconomicCategoryTypeEnum } from "../../domain";
import { BILLING_INDICATOR_NOT_VALID, GOOD_OR_SERVICE_INDICATOR_NOT_VALID, PRODUCT_NAME_NOT_VALID, PRODUCT_PRICE_NOT_VALID, PRODUCT_QTY_NOT_VALID, RETAINED_ISR_IS_NOT_VALID, RETAINED_VAT_IS_NOT_VALID } from "@ms-encf-mancof/business";

export class EcfItemSAPDto {
    @ApiProperty()
    @IsEnum(BillingIndicatorEnum, { message: BILLING_INDICATOR_NOT_VALID })
    indicadorFacturacion: number;

    @ApiProperty()
    @IsEnum(EconomicCategoryTypeEnum, { message: GOOD_OR_SERVICE_INDICATOR_NOT_VALID })
    indicadorBienOServicio: number;

    @ApiProperty()
    @MaxLength(80, { message: PRODUCT_NAME_NOT_VALID })
    nombreItem: string;

    @ApiProperty()
    @Min(0.01, { message: PRODUCT_QTY_NOT_VALID })
    @IsNumber({ maxDecimalPlaces: 2 }, { message: PRODUCT_QTY_NOT_VALID })
    cantidadItem: number;

    @ApiProperty()
    @Min(0.0001, { message: PRODUCT_PRICE_NOT_VALID })
    @IsNumber({ maxDecimalPlaces: 4 }, { message: PRODUCT_PRICE_NOT_VALID })
    precioUnitarioItem: number;

    @ApiProperty()
    @IsOptional()
    @Min(0.00, { message: RETAINED_VAT_IS_NOT_VALID })
    @IsNumber({ maxDecimalPlaces: 2 }, { message: RETAINED_VAT_IS_NOT_VALID })
    itbisRetenido?: number;

    @ApiProperty()
    @IsOptional()
    @Min(0.00, { message: RETAINED_ISR_IS_NOT_VALID })
    @IsNumber({ maxDecimalPlaces: 2 }, { message: RETAINED_ISR_IS_NOT_VALID })
    isrRetenido?: number;
  }