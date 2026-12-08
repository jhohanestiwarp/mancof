import { Ecf, EcfTypeEnum } from "libs/business/src/lib/domain";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { IXmlEcfFactory, XmlEcfFactoryOptions, XmlEcfTypeFactory } from "./xml-ecf-type.factory";
import { DirUtils, P12Reader, Signature } from "libs/business/src/lib/common";
import { XmlEcf31Factory, XmlEcf32Factory, XmlEcf33Factory, XmlEcf34Factory, XmlEcf41Factory, XmlEcf43Factory, XmlEcf44Factory, XmlEcf45Factory, XmlEcf46Factory, XmlEcf47Factory, XmlAnecfFactory } from ".";
import { XMLBuilder, XMLParser } from "fast-xml-parser";
import { AnulacionTag } from "../../../services";

@Injectable()
export class XmlEcfContextFactory {
  private readonly signature: Signature;
  private readonly parser: XMLParser;
  private readonly builder: XMLBuilder;

  private readonly factoryDict: Record<EcfTypeEnum, typeof XmlEcfTypeFactory>;

  constructor(
    private readonly config: ConfigService,
    private readonly du: DirUtils,
  ) {

    const certPathConfig = this.config.get("APAP_P12_PATH") || "certs/_apap.com.do.p12"; // Temp remove
    const certPath = this.du.getShared(certPathConfig);
    const passphrase = this.config.get("APAP_P12_PASSPHRASE") || "hector0390"; // Temp remove

    const { key, cert } = P12Reader.new(certPath, passphrase).getContent();

    this.signature = new Signature(key, cert);

    this.builder = new XMLBuilder({
      processEntities: false,
      attributeNamePrefix: '@',
      textNodeName: '#text',
      ignoreAttributes: false,
      oneListGroup: true,
    });

    this.parser = new XMLParser({
      processEntities: false,
      attributeNamePrefix: '@',
      textNodeName: '#text',
      ignoreAttributes: false,
      parseTagValue: false,
      numberParseOptions: {
        leadingZeros: false,
        hex: true,
      },
    });

    this.factoryDict = {
      [EcfTypeEnum.electronicTaxCreditInvoice]: XmlEcf31Factory,
      [EcfTypeEnum.electronicConsumptionInvoice]: XmlEcf32Factory,
      [EcfTypeEnum.electronicDebitNote]: XmlEcf33Factory,
      [EcfTypeEnum.electronicCreditNote]: XmlEcf34Factory,
      [EcfTypeEnum.electronicMinorExpenses]: XmlEcf43Factory,
      [EcfTypeEnum.electronicPurchases]: XmlEcf41Factory,
      [EcfTypeEnum.electronicSpecialRegimes]: XmlEcf44Factory,
      [EcfTypeEnum.electronicGovernmental]: XmlEcf45Factory,
      [EcfTypeEnum.electronicExportVoucher]: XmlEcf46Factory,
      [EcfTypeEnum.electronicForeignPaymentVoucher]: XmlEcf47Factory
    }
  }

  /**
   * Retorna un xml string correspondiente al tipo de ecf generado.
   */
  async getXmlEcf(ecf: Ecf) {

    const factory = await this.getFactory(ecf);
    const result = factory.serialize();

    return result;
  }

  /**
   * Crea un factory dependiendo del tipo de comprobante.
   */
  async getFactory(data: Ecf | AnulacionTag[], type?: string): Promise<IXmlEcfFactory> {

    const options: XmlEcfFactoryOptions = {
      xml: {
        DGII_ECF_ENVIRONMENT: this.config.get("DGII_ECF_ENVIRONMENT"),
        DGII_FC_DOMAIN_URL: this.config.get("DGII_FC_DOMAIN_URL"),
        DGII_ECF_DOMAIN_URL: this.config.get("DGII_ECF_DOMAIN_URL"),
        RNCEmisor: this.config.get("EMISOR_RNC") || '401000131',
        RazonSocialEmisor: this.config.get("EMISOR_RAZON_SOCIAL") || 'ASOCIACION POPULAR DE AHORROS Y PRESTAMOS (APAP)',
        DireccionEmisor: this.config.get("EMISOR_DIRECCION") || 'Av. Máximo Gómez, Esq. 27 de Febrero. El Vergel Sto. Dgo, R.D.',
      },
      uow: {
        parser: this.parser,
        builder: this.builder,
        signature: this.signature
      }
    };

    if (type == 'ANECF') {
      return new XmlAnecfFactory(options, data as AnulacionTag[]);
    }
  
    const ecf = data as Ecf;
    const factory: IXmlEcfFactory = (this.factoryDict[ecf.sequential.typeTaxReceipt.type]
      && new this.factoryDict[ecf.sequential.typeTaxReceipt.type](options, ecf));

    if (factory?.serialize == undefined)
      throw new Error("Tipo no admitido por la DGII.");

    return factory;
  }
}
