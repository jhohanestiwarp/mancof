import { relative, resolve } from "path";
import { P12Reader } from "./p12-reader";

describe('Testing certificate and getting data', () => {
  let reader: P12Reader;

  beforeAll(() => {
    const path = resolve(
      __dirname,
      relative(__dirname, 'shared/certs/_apap.com.do.p12')
    );

    const passphrase = process.env.APAP_P12_PASSPHRASE ?? "APAP1234";

    reader = P12Reader.new(path, passphrase);
  });


  it('1. reading certificate key and cert', () => {

    const result = reader.getContent();

    expect(result.key?.includes('-----BEGIN RSA PRIVATE KEY-----')).toBeTruthy();
    expect(result.cert?.includes('-----BEGIN CERTIFICATE-----')).toBeTruthy();
  });
});
