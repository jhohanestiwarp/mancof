import {
  BillingIndicatorEnum,
  Ecf,
  EcfTaxableAmountIndicatorEnum,
  FORMAT_DATES,
  IndicatorAgentRetentionorPerceptionEnum,
  DGII_LIMIT_DOC_REQUIRED,
  PaymentTypeEnum,
  Signature,
  breakDownAmount,
  getDate,
  tz,
  EcfTypeEnum
} from 'libs/business/src';
import { DateTime } from 'luxon';

import { XMLBuilder, XMLParser } from 'fast-xml-parser';
import { get, keys, round, set, sum, transform, unset } from 'lodash';
import { BadRequestException } from '@nestjs/common';
import * as qrcode from 'qrcode';

type RootNameType = 'ECF';

export interface IXmlEcfFactorySerializeResult {
  ecf: Ecf,
  totalAmount: number;
  xml: string,
  signatureDate?: string;
  secureCodeECF?: string;
  qr: {
    url: string,
    base64: string
  };
  filename: string;
}

export interface IXmlEcfFactory {
  /**
   * Retorna un xml string correspondiente al tipo de ecf generado.
   */
  serialize(): Promise<IXmlEcfFactorySerializeResult>
}

export interface XmlEcfFactoryOptions {
  xml: Record<string, any>;
  uow: {
    parser: XMLParser;
    builder: XMLBuilder;
    signature?: Signature;
  },
}

export interface IEncabezado {
  IdDoc: { eNCF: string },
  Emisor: { RNCEmisor: string }
}

interface IRetencion {
/**
 * @remind Actualmente Retencion es el único valido, todavía la percepción no entra en vigor
 */
  IndicadorAgenteRetencionoPercepcion: IndicatorAgentRetentionorPerceptionEnum;
  MontoITBISRetenido?: number;
  MontoISRRetenido?: number;
}

interface IItem {
  NumeroLinea: number;
  IndicadorFacturacion: number;
  Retencion?: IRetencion;
  NombreItem: string;
  IndicadorBienoServicio: number;
  CantidadItem: number;
  PrecioUnitarioItem: any;
  MontoItem: number;
}

export interface IDetailsItems {
  Item: IItem;
}

export interface ITotales {
  MontoGravadoTotal: number;
  MontoGravadoI1: number;
  MontoExento: number;
  ITBIS1: number;
  TotalITBIS: number;
  TotalITBIS1: number;
  MontoTotal: number;
  TotalITBISRetenido: number;
  TotalISRRetencion: number
}

export interface IReferenceInformation {
  NCFModificado: string;
  FechaNCFModificado: string;
  CodigoModificacion: number;
}

export interface AddCustomPartsToEcfFactory {

  /**
   * Aplicar reglas y/o validaciones correspondiente al tipo de ecf
   *
   * Nota: \
   * El orden de los campos es sumamente importante (ver documentación de formatos de ecf)
   * @return {Object} Agregar campos y reglas personalizadas
   */
  setCustomParts?(): void;
  setCustomPartsAfterSign?(): void;
  /**
   * Corresponde a la sección donde se indica la información del
   * comprobante fiscal electrónico modificado por la nota de crédito o débito electrónica
   * emitida o reemplazado por el e-CF emitido.
  */
 setRefInfo?(refInfo: IReferenceInformation): void;
 init?(ecf: Ecf);
 setTotalsAfterEvent?(Totales:ITotales): void;
}


export abstract class XmlEcfTypeFactory implements IXmlEcfFactory {
  private xmlObj: {
    [key in RootNameType]: Record<string, any>
  };
  private readonly builder: XMLBuilder;
  private readonly parser: XMLParser;
  private readonly signature: Signature;
  /**
   * Limite estipulado por la DGII para facturación
   */
  protected readonly K_250 = DGII_LIMIT_DOC_REQUIRED;
  private IndicadorMontoGravado: number;
  private readonly DetallesItems: IDetailsItems[];
  private readonly vat: number;

  private readonly filename: string;

  /**
   * Establece un nombre de archivo xml único por tipo de comprobante
   */
  protected abstract setFilename(): string;

  constructor(
    /**
     * Ir agregando los diferentes roots
     */
    private readonly options: XmlEcfFactoryOptions,
    private readonly ecf: Ecf,
    private readonly rootName: RootNameType = "ECF",
  ) {

    this.builder = options.uow.builder;
    this.parser = options.uow.parser;
    this.signature = options.uow.signature;

    (this as unknown as AddCustomPartsToEcfFactory)?.init?.call(this, this.ecf);
    this.buildXml();
    this.filename = this.setFilename();
  }

  private buildXml() {

    const vat = this.ecf.items.find(
      (i) => i.billingIndicator == BillingIndicatorEnum.ApplicableVat
    )?.vat;

    Object.assign(this, { vat });

    const RNCEmisor = this.options.xml.RNCEmisor;
    const RazonSocialEmisor = this.options.xml.RazonSocialEmisor;
    const DireccionEmisor = this.options.xml.DireccionEmisor;

    const FechaEmision = this.getDateString(this.ecf.issuanceDate);

    const TipoeCF = +this.ecf.sequential.typeTaxReceipt.type;
    const eNCF = this.ecf.encf;

    const FechaVencimientoSecuencia = this.getDateString(this.ecf.sequential.expDate);

    const IndicadorMontoGravado = this.ecf.taxableAmountIndicator;
    this.IndicadorMontoGravado = IndicadorMontoGravado;

    const TipoIngresos = this.ecf.typeOfIncome?.type;
    const TipoPago: number = +this.ecf.paymentType;

    const FechaLimitePago = TipoPago == PaymentTypeEnum.Credit ? this.ecf.paymentDueDate : undefined


    const IdentificadorExtranjero = this.ecf.foreignerId;
    const RNCComprador = (IdentificadorExtranjero == undefined && this.ecf.docId) || undefined;
    const RazonSocialComprador = (IdentificadorExtranjero == undefined && this.ecf.businessName) || undefined;

    const FechaHoraFirma = DateTime.now()
      .setZone(tz.santo_domingo)
      .toFormat(`${FORMAT_DATES.ES} HH:mm:ss`);

    const InformacionReferencia = this.getRefInfo();
    const DetallesItems = this.getDetailsItems();

    const Totales = this.getTotals();

    const xml = {
      '?xml': {
        '@version': '1.0',
        '@encoding': 'UTF-8',
      },
      [this.rootName]: {
        '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
        '@xmlns:xsd': 'http://www.w3.org/2001/XMLSchema',
        Encabezado: {
          Version: '1.0',
          IdDoc: {
            TipoeCF,
            eNCF,
            FechaVencimientoSecuencia,
            IndicadorMontoGravado,
            TipoIngresos,
            TipoPago,
            FechaLimitePago,
          },
          Emisor: {
            RNCEmisor,
            RazonSocialEmisor,
            DireccionEmisor,
            FechaEmision,
          },
          Comprador: {
            RNCComprador,
            RazonSocialComprador,
          },
          Totales,
        },
        DetallesItems,
        InformacionReferencia,
        FechaHoraFirma,
      },
    };

    this.xmlObj = xml;

    (this as unknown as AddCustomPartsToEcfFactory)?.setCustomParts?.call(this);
  }


  private getDateString(value: any, format: string = FORMAT_DATES.ES) {
    return getDate(value).toFormat(format);
  }


  /**
   * Retorna un xml string correspondiente al tipo de ecf generado.
   */
  async serialize() {
    // Convertir JSON a XML
    let xml = this.build();

    let signatureDate: string;
    let secureCodeECF: string;

    if (this.signature) {
      xml = this.signature.sign(xml, this.rootName);
      const xmlObj = this.parser.parse(xml);

      signatureDate = this.getFieldValueByPath("FechaHoraFirma", xmlObj);
      signatureDate = ["undefined", "null"].includes(signatureDate) ? undefined : signatureDate;

      const signatureValue = this.getFieldValueByPath("Signature.SignatureValue", xmlObj);
      secureCodeECF = ["undefined", "null"].includes(signatureValue) ? undefined : signatureValue.substring(0, 6);

      const self = (this as unknown as AddCustomPartsToEcfFactory);
      if (self?.setCustomPartsAfterSign != undefined) {
        this.xmlObj = xmlObj;

        self.setCustomPartsAfterSign();
        xml = this.build();
      }
    }

    const totals = this.getTotals();
    const totalAmount = totals.MontoTotal;

    const filename = this.filename;

    const result = {
      xml,
      totalAmount,
      ecf: this.ecf,
      signatureDate,
      secureCodeECF,
      filename
    } as IXmlEcfFactorySerializeResult;

    await this.addQrUrlToResult(result);

    return result;
  }

  private build() {
    let xml: string = this.builder.build(this.xmlObj);
    return xml;
  }

  /**
   * Remueve propiedad al objeto xml
   * @param {string} pathFields - Ruta de propiedad a remover (array)
   */
  protected removeFieldByPath(pathFields: string[], condition: (value) => boolean = () => true) {
    if (pathFields.length == 0)
      return;

    for (let index = 0; index < pathFields.length; index++) {
      const path = pathFields[index];

      if (condition.call(this, this.getFieldValueByPath(path)) === false)
        break;

      unset(this.xmlObj[this.rootName], path);
    }
    this.recalculate(...pathFields);
  }

  /**
   * @description - Agrega una propiedad/valor a la propiedad al objeto xml
   * @param pathField - Ruta de propiedad a agregar
   * @param valueToInsert - Valor a insertar
   * @param prevPropName - Nombre de la propiedad que se encontrará antes de la propiedad a establecer el valor, si es undefined/null se agrega el valor.
   *
   * Se elegirá el primer tag que se encuentre en la lista especificada, de izquierda a derecha.
   */
  protected setFieldValueByPath(pathField: string, valueToInsert, prevPropName?: string[], condition?: () => void) {

    if (condition?.call(this) === false) {
      return;
    }

    if (prevPropName == undefined) {
      this.xmlObj[this.rootName] = set(this.xmlObj[this.rootName], pathField, valueToInsert);
      this.recalculate(pathField);
      return;
    }

    /**
     * el siguiente código es para establecer una posición particular para el tag
     */
    const segments = pathField.split(".");
    const fieldName = segments.pop();
    const path = segments.join('.');
    let container = this.getFieldValueByPath<any>(path);
    const containedKeys = keys(container);

    let refKey = containedKeys.find(key => prevPropName.includes(key));

    container = refKey == undefined
      ? { ...container, [fieldName]: valueToInsert }
      : transform(container, (result, value, key) => {
        result[key] = value;
        if (refKey == key) {
          result[fieldName] = valueToInsert;
        }
      }, {});

    this.setFieldValueByPath(path, container);
  }

  protected recalculate(...pathFieldAffected: string[]) {
    const recalculate = pathFieldAffected.some(pfa => pfa.toLowerCase().includes("totales") || pfa.toLowerCase().includes("item") || pfa.toLowerCase().includes("monto"))
    if (recalculate == false) return;

    const DetallesItems = this.getFieldValueByPath<IDetailsItems[]>("DetallesItems");
    let totals = this.getFieldValueByPath<ITotales>("Totales");
    if (DetallesItems == undefined || totals == undefined)
      return;

    Object.assign(this, { DetallesItems });

    if (totals.ITBIS1 == undefined) {
      Object.assign(this, { vat: undefined });
    }

    totals = this.getTotals();
    this.setFieldValueByPath("Encabezado.Totales", totals);
  }

  /**
   * Obtiene una propiedad del objeto xml
   * @param {string} pathField - Ruta de propiedad a obtener el valor
   */
  protected getFieldValueByPath<T = string>(pathField, xmlObj?: Record<string, any>) {
    const root = (xmlObj ?? this.xmlObj);
    const rootProp = (root && root[this.rootName]) || undefined;
    return get(rootProp, pathField) as T;
  }

  private getDetailsItems(items = this.ecf.items): IDetailsItems[] {

    const isTaxable = this.IndicadorMontoGravado == EcfTaxableAmountIndicatorEnum.VatIncluded;

    const DetallesItems = items.map((value, idx) => {
      const NumeroLinea = idx + 1;
      const IndicadorFacturacion: number = +value.billingIndicator;
      const isTaxableBill = value.billingIndicator == BillingIndicatorEnum.ApplicableVat;

      const NombreItem = value.itemName;
      const IndicadorBienoServicio: number = +value.economicActivityType;
      const CantidadItem = +value.quantity;

      let PrecioUnitarioItem;
      if (isTaxableBill) {
        if (isTaxable)
          PrecioUnitarioItem = +value.amount / CantidadItem;
        else {
          const { unitPrice } = breakDownAmount(value.amount, value.vat, value.quantity)
          PrecioUnitarioItem = unitPrice;
        }
      }
      else {
        PrecioUnitarioItem = +value.amount;
      }

      let Retencion: IRetencion;

      if (value.retainedVAT > 0 || +value.retainedISR > 0) {
        Retencion = {
          IndicadorAgenteRetencionoPercepcion: IndicatorAgentRetentionorPerceptionEnum.R,
        };

        // establecer el itbis retenido si el indicador de facturacion es diferente a exento
        +value.retainedVAT > 0 && value.billingIndicator != BillingIndicatorEnum.Exempted
        && (Retencion.MontoITBISRetenido = +value.retainedVAT)

        // establece el isr retenido si este tiene un valor mayor a 0
        +value.retainedISR > 0 && (Retencion.MontoISRRetenido = +value.retainedISR)
      }

      const MontoItem = PrecioUnitarioItem * CantidadItem;

      const Item: IItem = {
        NumeroLinea,
        IndicadorFacturacion,
        Retencion,
        NombreItem,
        IndicadorBienoServicio,
        CantidadItem,
        PrecioUnitarioItem,
        MontoItem,
      }

      return { Item } as IDetailsItems;
    });


    Object.assign(this, { DetallesItems });
    return DetallesItems;
  }

  private getTotals() {

    const isTaxable = this.IndicadorMontoGravado == EcfTaxableAmountIndicatorEnum.VatIncluded;

    /**
     * ítem con indicador de facturación=1
     */
    const vat = this.vat;

    /**
     * Total de la suma de valores de
        Ítems gravados asignados a
        ITBIS tasa 1, menos
        descuentos más recargos. 12
        Condicional a que en la línea de
        detalle exista algún ítem
        gravado a tasa ITBIS1.

     *  Si el indicador monto gravado es
        =1, se debe dividir la suma de valores
        del monto ítem con indicador de
        facturación=1, entre (1+tasa ITBIS
        tasa 1), menos descuentos más
        recargos.
     */
    const items = this.DetallesItems.map(di=>di.Item);

    const itemsMontoGravadoI1 = items
      .filter(i => i.IndicadorFacturacion == BillingIndicatorEnum.ApplicableVat)
      .map(i => {
        const { subTotal: result } = isTaxable ? breakDownAmount(i.MontoItem, vat) : { subTotal: i.MontoItem };
        return result;
      });

    const MontoGravadoI1 = itemsMontoGravadoI1.length > 0 ? round(sum(
      itemsMontoGravadoI1
    ), 2) : undefined;
    //  -------------------------------- EXENTO --------------------------------
    const itemsMontoExento = items
      .filter(i => i.IndicadorFacturacion == BillingIndicatorEnum.Exempted)
      .map(i => {
        return i.MontoItem;
      });

    const MontoExento = itemsMontoExento.length > 0 ? round(sum(itemsMontoExento), 2) : undefined;
    //  ------------------------------------------------------------------------------------------
    const retenciones = items.filter(i=>i.Retencion != undefined).map(i=>i.Retencion);
    //  -------------------------------- ITBIS RETENIDO --------------------------------
    const itemsTotalITBISRetenido = retenciones
      .filter(r => r.IndicadorAgenteRetencionoPercepcion ==IndicatorAgentRetentionorPerceptionEnum.R
         && r.MontoITBISRetenido > 0)
      .map(r => {
        return r.MontoITBISRetenido;
      });

      const TotalITBISRetenido = round(sum(itemsTotalITBISRetenido), 2) ?? 0;
    //  -------------------------------- ISR RETENCION --------------------------------
      const itemsTotalISRRetencion = retenciones
      .filter(r => r.IndicadorAgenteRetencionoPercepcion ==IndicatorAgentRetentionorPerceptionEnum.R
         && r.MontoISRRetenido > 0)
      .map(r => {
        return r.MontoISRRetenido;
      });

    const TotalISRRetencion = round(sum(itemsTotalISRRetencion), 2) ?? 0;
    //  -----------------------------------------------------------------

    /**
     * Campo requerido \
     * Ver documentación para mas información
     */
    const MontoGravadoTotal = MontoGravadoI1;

    const ITBIS1 = (vat != undefined && Math.trunc(vat * 100)) || undefined;

    const TotalITBIS1 = (vat != undefined && +(MontoGravadoI1 * vat).toFixed(2)) || undefined;

    /**
     * Campo requerido \
     * Ver documentación para mas información
     */
    const TotalITBIS = TotalITBIS1;

    const MontoTotal = sum([MontoGravadoTotal, TotalITBIS, MontoExento]);

    
    const Totales = {
      MontoGravadoTotal,
      MontoGravadoI1,
      MontoExento,
      ITBIS1,
      TotalITBIS,
      TotalITBIS1,
      MontoTotal,
      TotalITBISRetenido,
      TotalISRRetencion
    } as ITotales;
    
    (this as unknown as AddCustomPartsToEcfFactory)?.setTotalsAfterEvent?.call(this, Totales);
    return Totales;
  }

  /**
   * Corresponde a la sección donde se indica la información del
   * comprobante fiscal electrónico modificado por la nota de crédito o débito electrónica
   * emitida o reemplazado por el e-CF emitido.
   */
  private getRefInfo(): IReferenceInformation {
    const self = (this as unknown as AddCustomPartsToEcfFactory);

    if (self?.setRefInfo == undefined)
      return undefined;

    const refInfo: IReferenceInformation = {
      NCFModificado: undefined,
      FechaNCFModificado: undefined,
      CodigoModificacion: undefined,
    };

    self.setRefInfo(refInfo);

    if (Object.values(refInfo).every(val => val != undefined)) {
      return refInfo;
    }

    const keys = Object.keys(refInfo).join();

    throw new BadRequestException(`A las propiedades ${keys} se les debe asignar valores`);
  }


  private async addQrUrlToResult(result: IXmlEcfFactorySerializeResult) {

    const type = result.ecf.sequential.typeTaxReceipt.type;
    const isFc = type == EcfTypeEnum.electronicConsumptionInvoice && result.totalAmount < this.K_250;
    const endpoint = `${isFc ? this.options.xml.DGII_FC_DOMAIN_URL : this.options.xml.DGII_ECF_DOMAIN_URL}${this.options.xml.DGII_ECF_ENVIRONMENT}`;
    const consultatimbre = `consultatimbre${isFc ? 'fc' : ''}`;
    const emisorrnc = this.options.xml.RNCEmisor;

    let queryString = '';
    queryString += `rncemisor=${encodeURI(emisorrnc)}`;
    queryString += `&montototal=${result.totalAmount}`;
    queryString += `&codigoseguridad=${encodeURI(result.secureCodeECF)}`;
    queryString += `&encf=${encodeURI(result.ecf.encf)}`;

    if (isFc == false) {
      queryString += `&fechaemision=${encodeURI(this.getDateString(result.ecf.issuanceDate))}`;
      queryString += `&rnccomprador=${encodeURI(result.ecf.docId)}`;
      queryString += `&fechafirma=${encodeURI(result.signatureDate)}`;
    }

    const url = `${endpoint}/${consultatimbre}?${queryString}`;
    const base64 = await qrcode.toDataURL(url, { errorCorrectionLevel: 'L' });

    result.qr = {
      url,
      base64
    };
  }
}
