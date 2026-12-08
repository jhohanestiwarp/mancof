// import * as fp from 'lodash/fp';
import { ACENTUADAS } from '../constants';

export {};

const replaceAccentedVowels="replaceAccentedVowels";
const empty = "empty";

declare global {
  interface String {
    /**
     * Remplaza las vocales acentuadas por su respectivo unicode
     */
    [replaceAccentedVowels](): string;
    /**
     * propiedad estática representa un valor string con length == 0
     */
    [empty]: string;
  }
  interface StringConstructor {
    [empty]: string;
  }
}


Object.defineProperty(String.prototype, replaceAccentedVowels, {
  value: function () {
    const text: string = this;
    if (text == undefined)
      return text;

    const result = text
      .replace(/á/g, ACENTUADAS.a)
      .replace(/é/g, ACENTUADAS.e)
      .replace(/í/g, ACENTUADAS.i)
      .replace(/ó/g, ACENTUADAS.o)
      .replace(/ú/g, ACENTUADAS.u)
    return result;
  },
  configurable: false,
  writable: false
});


String.prototype.empty = '';
String.empty = '';
