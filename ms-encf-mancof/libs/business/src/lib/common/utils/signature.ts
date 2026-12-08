import crypto from 'crypto';
import { DOMParser } from '@xmldom/xmldom';
import { SignedXml } from 'xml-crypto';
import fs from "fs";

class Digest {
  sort = (elements: any) => {
    const comparator = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0);
    const items = Array.from(elements);
    const sorted = items.sort(comparator);
    return sorted;
  };

  getHash = (xml: string) => {
    const doc = new DOMParser().parseFromString(xml) as any;
    const attrs = doc.childNodes[0].attributes;

    const items = this.sort(attrs);
    Object.assign(doc.childNodes[0].attributes, items);

    /**
     * Change the order of the namespace
     */
    const shasum = crypto.createHash('sha256');
    shasum.update(doc.toString(), 'utf8');
    const res = shasum.digest('base64');

    return res;
  };

  getAlgorithmName = function () {
    return 'http://www.w3.org/2001/04/xmlenc#sha256';
  };
}

/**
 * Firma de xml
 */
export class Signature {

  /**
   * Firmar xml
   * @param {string} privateKey - Key privado obtenido a partir de un certificado
   * @param {string} publicCert - Certificado publico
  */
  constructor(private readonly privateKey: string, private readonly publicCert: string) {

  }

  cleanNodes(node: any) {
    for (let n = 0; n < node.childNodes.length; n++) {
      const child = node.childNodes[n];
      if (child.nodeType === 8 ||
        (child.nodeType === 3 && !/\S/.test(child.nodeValue))) {
        node.removeChild(child);
        n--;
      } else if (child.nodeType === 1) {
        this.cleanNodes(child);
      }
    }
  }

  /**
   * Firmar xml
   * @param {string} xmlStr - Representación en string del xml
   * @param {string} filePathToSave - Ruta donde se guardara el xml firmado
  */
  sign(xmlStr: string, xmlroot: string, filePathToSave?: string) {

    /**
     * Firmador 😂
     */
    const signature = new SignedXml({
      privateKey: this.privateKey,
      publicCert: this.publicCert,
      signatureAlgorithm: 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256',
      canonicalizationAlgorithm: 'http://www.w3.org/TR/2001/REC-xml-c14n-20010315',
    });

    /**
     * Algoritmo personalizado
     */
    signature.HashAlgorithms['http://myDigestAlgorithm'] = Digest;

    /**
     * Agregamos la referencia que definirá los parametros al algoritmo de firma
     */
    signature.addReference({
      xpath: `//*[local-name(.)='${xmlroot}']`,
      transforms: ['http://www.w3.org/2000/09/xmldsig#enveloped-signature'],
      digestAlgorithm: "http://myDigestAlgorithm",
      uri: undefined,
      digestValue: undefined,
      inclusiveNamespacesPrefixList: undefined,
      isEmptyUri: true,
    });

    /**
     * Parse del string como un json html-dom
     */
    const htmlDom = new DOMParser().parseFromString(xmlStr, 'text/xml');

    /**
     * Clean xml
     */
    this.cleanNodes(htmlDom);

    /**
     * Sign
     */
    signature.computeSignature(htmlDom.toString());
    const xmlSigned = signature.getSignedXml();

    /**
     * Guardar en un archivo
     */
    if (filePathToSave)
    fs.writeFileSync(filePathToSave, xmlSigned);

    return xmlSigned;
  }
}

