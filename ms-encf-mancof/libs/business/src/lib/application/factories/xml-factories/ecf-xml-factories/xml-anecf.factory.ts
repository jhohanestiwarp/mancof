import { BadRequestException } from '@nestjs/common';
import { IXmlEcfFactory, IXmlEcfFactorySerializeResult, XmlEcfFactoryOptions } from './xml-ecf-type.factory';
import { FORMAT_DATES, Signature, tz } from '../../../../common';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';
import { get } from 'lodash';
// import { EcfAcknowledgmentReceiptDto } from "../../../dtos";
import { DateTime } from 'luxon';
import { AnulacionTag } from '../../../services';

export class XmlAnecfFactory implements IXmlEcfFactory {
  private readonly builder: XMLBuilder;
  private readonly signature: Signature;
  private readonly filename: string;
  private readonly parser: XMLParser;
  private versionMagicNumber: string = '1.0';
  xmlObj: any;

  constructor(
    private readonly options: XmlEcfFactoryOptions,
    private readonly cancellationData: AnulacionTag[]
  ) {
    this.builder = options.uow.builder;
    this.parser = options.uow.parser;
    this.signature = options.uow.signature;
    this.signature = options.uow.signature;
    this.filename = this.setFilename();
  }

  private buildObjXml() {
    // Encabezado
    const Version = this.versionMagicNumber;
    const RncEmisor = this.options.xml.RNCEmisor;
    let CantidadeNCFAnulados = 0;
    this.cancellationData.forEach((c) => {
      CantidadeNCFAnulados += Number(c.CantidadeNCFAnulados || 0);
    });
    const FechaHoraAnulacioneNCF = DateTime.now()
      .setZone(tz.santo_domingo)
      .toFormat(`${FORMAT_DATES.ES} HH:mm:ss`);
    const DetalleAnulacion = this.cancellationData.map((Anulacion) => {
      const { NoLinea, TipoeCF, CantidadeNCFAnulados } = Anulacion;
      const TablaRangoSecuenciasAnuladaseNCF = Anulacion.Secuencias.map(
        (Secuencias) => ({ Secuencias })
      );
      return {
        Anulacion: {
          NoLinea,
          TipoeCF,
          TablaRangoSecuenciasAnuladaseNCF,
          CantidadeNCFAnulados,
        },
      };
    });

    this.xmlObj = {
      '?xml': {
        '@version': '1.0',
        '@encoding': 'UTF-8',
      },
      ANECF: {
        '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
        '@xmlns:xsd': 'http://www.w3.org/2001/XMLSchema',
        Encabezado: {
          Version,
          RncEmisor,
          CantidadeNCFAnulados,
          FechaHoraAnulacioneNCF,
        },
        DetalleAnulacion,
      },
    };

    return this.xmlObj;
  }

  private build() {
    const obj = this.buildObjXml();

    // construimos el xml
    let xml: string = this.builder.build(obj);

    // firmamos el xml
    xml = this.signature.sign(xml, 'ANECF');

    return xml;
  }

  async serialize(): Promise<IXmlEcfFactorySerializeResult> {
    // Convertir JSON a XML
    let xml = this.build();
    const filename = this.filename;
    let signatureDate: string;
    let secureCodeECF: string;

    const xmlObj = this.parser.parse(xml);
    signatureDate = this.getFieldValueByPath("Encabezado.FechaHoraAnulacioneNCF", xmlObj);
    signatureDate = ["undefined", "null"].includes(signatureDate) ? undefined : signatureDate;

    const signatureValue = this.getFieldValueByPath("Signature.SignatureValue", xmlObj);
    secureCodeECF = ["undefined", "null"].includes(signatureValue) ? undefined : signatureValue.substring(0, 6);

    const result: IXmlEcfFactorySerializeResult = {
      xml,
      filename,
      signatureDate,
      secureCodeECF,
      qr: null,
      ecf: null,
      totalAmount: null,
    };

    return result;
  }

  /**
   * Establece un nombre de archivo xml único por tipo de comprobante
   */
  protected setFilename(): string {
    const { RNCEmisor } = this.options.xml;
    const filename = `${RNCEmisor}_ANECF${Date.now()}`;
    return filename;
  }

  protected getFieldValueByPath<T = string>(
    pathField,
    xmlObj?: Record<string, any>
  ) {
    const root = xmlObj;
    const rootProp = (root && root['ANECF']) || undefined;
    return get(rootProp, pathField) as T;
  }
}
