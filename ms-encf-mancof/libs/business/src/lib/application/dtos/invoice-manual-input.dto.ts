import { DateTime } from "luxon";
import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsDateString, IsNotEmpty, IsNumber, IsOptional, MaxLength, ValidateIf } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { CustomValidate, FORMAT_DATES, InputBaseDto, IsValidDRDoc } from "../../common";
import { BillingIndicatorEnum, Ecf, EcfItem, EcfTaxableAmountIndicatorEnum, InvoiceManual, PaymentTypeEnum, isValidPaymentMethod } from "../../domain";
import { PaymentMethodInputDto } from "./payment-method-input.dto";
import { sum } from "lodash";

export class InvoiceManualInputDto extends InputBaseDto {

  /**
   * Nombre comercial del contribuyente
   */
  @ApiProperty({ description: "Nombre comercial", example: "Nombre comercial", default: "Nombre comercial" })
  @IsOptional()
  businessName?: string;
  /**
   * Documento del contribuyente cedula/rnc
   */
  @ApiProperty({ description: "Documento del contribuyente cédula/rnc", example: '00114905656' })
  @IsValidDRDoc()
  @IsOptional()
  docId?: string;
  /**
   * Fecha del encf
  */
  @ApiProperty({ description: "Fecha del encf", example: DateTime.local().toISODate() })
  @IsNotEmpty({ message: "Fecha del ecf es requerido" })
  @IsDateString({}, { message: `Fecha del ecf debe tener el formato ${FORMAT_DATES.ISO}` })
  @CustomValidate((value) => {
    const input = DateTime.fromISO(value)
    if (input.isValid == false) return false;

    const now = DateTime.local();
    // se compara si la fecha de comprobante esta en el mismo año y menor igual que el mes en curso
    return now.year == input.year && input.month <= now.month;
  }, {
    message(valArgs) {
      const input = DateTime.fromFormat(valArgs.value, FORMAT_DATES.ISO);
      if (input.isValid == false) return `Fecha del ecf debe tener el formato ${FORMAT_DATES.ISO}`;

      const now = DateTime.local({ locale: 'es' });
      return `Fecha del ecf debe estar en el período actual (${now.year}${now.toFormat('MM')})`
    },
  })
  issuanceDate: string = DateTime.local().toISODate();
  /**
   * Fecha de retención
  */
  @ApiPropertyOptional({ description: "Fecha de retención", example: DateTime.local().toISODate() })
  @ValidateIf((obj: InvoiceManualInputDto) => obj.vatExempted != true)
  @IsOptional()
  @IsDateString({}, { message: `Fecha de retención debe tener el formato ${FORMAT_DATES.ISO}` })
  @CustomValidate((value, obj: InvoiceManualInputDto) => {
    if (value == undefined) return true;

    const input = DateTime.fromISO(value)
    if (input.isValid == false) return false;

    // fecha del comprobante
    const encfDate = DateTime.fromISO(obj.issuanceDate);

    // comparación del año, mes y dia (menor o igual) de la fecha de comprobante contra la fecha de retención
    return input.year == encfDate.year && input.month == encfDate.month && input.day <= encfDate.day;
  }, {
    message(valArgs) {
      const encfDate = DateTime.fromISO((valArgs.object as InvoiceManualInputDto).issuanceDate, { locale: 'es' });
      return `Fecha de retención debe estar comprendida en el periodo de (${encfDate.year}${encfDate.toFormat('MM')})`
    },
  })
  retentionDate?: string;
  /**
   * Tipo de documento
  */
  @ApiProperty({ description: "Tipo de documento", type: Number, example: 1 })
  @IsNotEmpty({ message: "Tipo de documento es requerido" })
  @IsNumber()
  typeTaxReceiptId: number;
  /**
   * Id de la sucursal
  */
  @ApiProperty({ description: "Id de la sucursal", type: String, example: '069' })
  @IsNotEmpty({ message: "Id de sucursal es requerido" })
  branchCode: string;
  /**
   * Tipo de ingreso
  */
  @ApiProperty({ description: "Tipo de ingreso", type: Number, example: 1 })
  @IsNumber()
  @IsOptional()
  typeOfIncomeId?: number;
  /**
   * Valor de comprobante
  */
  @ApiProperty({ description: "Valor de documento", type: Number, example: 10000 })
  @IsNotEmpty({ message: "Valor de documento es requerido" })
  @IsNumber({ maxDecimalPlaces: 2 })
  totalAmount: number;
  /**
   * ITBIS retenido
  */
  @ApiPropertyOptional({ description: "ITBIS retenido", type: Number, example: 500 })
  @ValidateIf((obj: InvoiceManualInputDto) => obj.vatExempted != true)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @CustomValidate((_, obj: InvoiceManualInputDto) => {
    return obj.retentionDate != undefined;
  }, {
    message: "ITBIS retenido tiene valor por tanto fecha de retención es requerida"
  })
  retainedVAT?: number;
  /**
   * Concepto
  */
  @ApiProperty({ description: "Concepto", example: "prueba" })
  @IsNotEmpty({ message: "Concepto es requerido" })
  @MaxLength(80, { message: "Concepto debe contener hasta 80 caracteres" })
  concept: string;
  /**
   * Nota
  */
  @ApiPropertyOptional({ description: "Nota" })
  @IsOptional()
  note?: string;
  /**
   * Marca que la factura está exenta de ITBIS
   * cuando esta marca esta establecida en true. Entonces, fecha de retención y itbis retenido deben estar establecido como undefined
   */
  @ApiProperty({ example: true, default: false, description: "Marca que la factura está exenta de ITBIS. Cuando esta marca esta establecida en true, Fecha de retención y itbis retenido deben estar establecido como undefined" })
  @ValidateIf((obj: InvoiceManualInputDto) => obj.vatExempted == true)
  @IsBoolean()
  @CustomValidate((value, obj: InvoiceManualInputDto) =>
    value == true && (obj.retainedVAT == undefined && obj.retentionDate == undefined),
    { message: "Esta factura ha sido marcada como exenta de ITBIS. Por lo que, ITBIS retenido y fecha de retención son inválidas" })
  vatExempted: boolean;

  @ApiPropertyOptional({ description: "Forma de pago, máximo 7 registros", type: PaymentMethodInputDto, isArray: true, items: { maxItems: 7, uniqueItems: true } })
  @IsOptional()
  @IsArray({ message: "Formas de pago es un array de valores" })
  @ArrayMaxSize(7, { message: "Formas de pago tiene permitido un máximo 7 elementos" })
  @ArrayUnique(item => item.code, { message: "Formas de pagos repetidos" })
  @CustomValidate((value: PaymentMethodInputDto[]) => {
    /**
     * Valida que todas las key sean parte del tipo PaymentMethod
     */
    const result = value.every(v => isValidPaymentMethod(v.code));
    return result;
  }, { message: "La forma de pago es inválida. contiene métodos de pago no aceptables" })
  @CustomValidate((value: PaymentMethodInputDto[], obj: InvoiceManualInputDto) => {
    /**
     * Validar que la sumatoria de los métodos de pago sea igual al monto total facturado
     */
    const sumPaymentMethodAmount = sum(value.map(v => v.amount));
    return sumPaymentMethodAmount === obj.totalAmount;
  }, { message: "La sumatoria del método de pago tiene que ser igual al Monto total facturado" })
  paymentMethod?: PaymentMethodInputDto[];

  invoiceManualInfo() {
    const { branchCode, note, retentionDate } = this;
    return {
      branchCode,
      note,
      retentionDate
    } as unknown as InvoiceManual;
  }

  ecfInfo() {

    const {
      businessName,
      concept,
      typeOfIncomeId,
      paymentMethod,
      vatExempted,
      docId,
      issuanceDate,
      totalAmount: amount
    } = this;

    const retainedVAT = (vatExempted != true && this.retainedVAT) || undefined;

    let info = {
      docId,
      taxableAmountIndicator: (vatExempted == true) ? EcfTaxableAmountIndicatorEnum.VatNotIncluded : EcfTaxableAmountIndicatorEnum.VatIncluded,
      issuanceDate,
      businessName,
      paymentMethod,
      paymentType: PaymentTypeEnum.Cash,
      typeOfIncome: {
        id: typeOfIncomeId
      },
      items: [{
        itemName: concept,
        billingIndicator: (vatExempted == true && BillingIndicatorEnum.Exempted) || BillingIndicatorEnum.ApplicableVat,
        quantity: 1,
        retainedVAT,
        amount,
      } as EcfItem]
    } as unknown as Ecf;

    return info;
  }

}

