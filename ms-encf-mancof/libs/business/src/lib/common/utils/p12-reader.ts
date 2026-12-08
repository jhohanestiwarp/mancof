import fs from 'fs';
import forge from 'node-forge';

export class P12Reader {
  key: string;
  cert: string;

  private constructor(private readonly p12FilePath: string, private readonly passphrase: string) {
    Object.assign(this, this.get());
  }

  private getCertificateFromP12 = (
    p12: forge.pkcs12.Pkcs12Pfx
  ): string | undefined => {
    const certData = p12.getBags({ bagType: forge.pki.oids.certBag });

    const certificates = certData[forge.pki.oids.certBag];
    if (certificates?.length) {
      const certificate = certificates[0];
      if (certificate.cert) {
        const pemCertificate = forge.pki.certificateToPem(certificate.cert);

        if (typeof pemCertificate === 'undefined') {
          throw new Error('Unable to get pen certificate.');
        }

        return pemCertificate;
      } else {
        throw new Error('Certificate not found');
      }
    } else {
      throw new Error('Certificate bags not found');
    }
  };

  private getKeyFromP12 = (p12: forge.pkcs12.Pkcs12Pfx): string | undefined => {
    const certData = p12.getBags({
      bagType: forge.pki.oids.pkcs8ShroudedKeyBag,
    });
    const pkcs8Keys = certData[forge.pki.oids.pkcs8ShroudedKeyBag];
    let pkcs8Key = pkcs8Keys ? pkcs8Keys[0] : undefined;

    if (typeof pkcs8Key === 'undefined') {
      const certificates = certData[forge.pki.oids.certBag];
      if (certificates?.length) {
        const certificate = certificates[0];
        pkcs8Key = certificate;
      }
    }

    if (typeof pkcs8Key === 'undefined') {
      throw new Error('Unable to get private key.');
    }

    const pemKey = pkcs8Key.key && forge.pki.privateKeyToPem(pkcs8Key.key);
    //pemKey = pemKey.replace(/\r\n/g, '');

    return pemKey;
  };


  private get() {

    // Leer el archivo .p12
    const p12Data = fs.readFileSync(this.p12FilePath, 'base64');

    const p12Der = forge.util.decode64(p12Data);
    // Decodificar el archivo .p12 usando la contraseña
    const p12Asn1 = forge.asn1.fromDer(p12Der);
    const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, false, this.passphrase);

    // Obtener la clave privada y el certificado
    const key = this.getKeyFromP12(p12);
    const cert = this.getCertificateFromP12(p12);

    return {
      key,
      cert,
    }
  }

  getContent() {
    return {
      key: this.key,
      cert: this.cert,
    }
  }

  static new(p12FilePath: string, passphrase: string) {
    return new P12Reader(p12FilePath, passphrase);
  }
}
