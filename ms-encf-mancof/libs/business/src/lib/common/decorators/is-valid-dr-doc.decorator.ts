import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { DocumentType } from '../../domain';

function drTaxIDValidator(rnc: string): -1 | 0 | 1 {
  const peso = [7, 9, 8, 6, 5, 4, 3, 2];
  let suma = 0;

  if (rnc.length !== 9) {
    return -1;
  } else {
    for (let i = 0; i < 8; i++) {
      const digit = parseInt(rnc.charAt(i), 10);
      if (isNaN(digit)) {
        return 0;
      }
      suma += digit * peso[i];
    }

    const division = Math.floor(suma / 11);
    const resto = suma - division * 11;
    let digito = 0;

    if (resto === 0) {
      digito = 2;
    } else if (resto === 1) {
      digito = 1;
    } else {
      digito = 11 - resto;
    }

    const lastDigit = parseInt(rnc.charAt(8), 10);

    if (digito !== lastDigit) {
      return 0;
    }
  }

  return 1;
}

/**
 * Validador del algoritmo de la cedula con el modulo 11
 */
function drIDValidator(id: string): -1 | 0 | 1 {
  // Verificar que la cédula tenga 11 dígitos
  if (id.length !== 11) {
    return -1;
  }

  // Remove hyphens if present
  const cedula = id.replace(/-/g, '');

  // Extraer los primeros 10 dígitos (cedula sin el dígito de verificación)
  const cedulaDigits = cedula.substring(0, cedula.length - 1);

  // Extraer el dígito de verificación
  const verificador = parseInt(cedula.substring(cedula.length - 1));

  // Realizar la validación con el algoritmo de módulo 10
  let suma = 0;
  for (let i = 0; i < cedulaDigits.length; i++) {
    let mod = i % 2 === 0 ? 1 : 2;
    let res = parseInt(cedulaDigits.substring(i, i + 1)) * mod;
    if (res > 9) {
      let uno = parseInt(res.toString().substring(0, 1));
      let dos = parseInt(res.toString().substring(1, 2));
      res = uno + dos;
    }
    suma += res;
  }

  const el_numero = (10 - (suma % 10)) % 10;

  // Validar el dígito de verificación y que la cédula no inicie con "000"
  if (el_numero === verificador && cedula.substring(0, 3) !== '000') {
    return 1;
  } else {
    return 0;
  }
}

/**
 * Valida si es un documento de identidad dominicano (RNC/Cédula) es valido
 *
 */
const IsValidDRDoc = function (
  docTypeProp?: string,
  validationOptions?: ValidationOptions
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'customValidate',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [docTypeProp],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [docTypeProp] = args.constraints;
          const docType = args.object[docTypeProp] as DocumentType;

          let result;
          if (docTypeProp != undefined) {
            if (docType == 'cedula'){  // validación de cédula
              result = drIDValidator(value)
            };

            if (docType == 'RNC'){ // validación de rnc
              result = drTaxIDValidator(value); 
            }
          } else {
            result = drIDValidator(value); // validación de cédula

            if (result != 1) {
              result = drTaxIDValidator(value); // validación de rnc
            }
          }

          // Store the result value in a custom property
          result < 1 && (args.object['_customValidationResult'] = result);
          return result === 1;
        },
        defaultMessage(args: ValidationArguments) {
          // Access the stored result value from the custom property
          const result = args.object['_customValidationResult'];
          delete args.object['_customValidationResult'];

          if (result == -1){
            return 'El RNC/Cédula es inválida, por favor validar que sea un documento válido';
          }
            
          return 'El RNC/Cédula es inválido';
        },
      },
    });
  };
};

const IsDocAlgorithmValidate = IsValidDRDoc;

export {
  IsValidDRDoc,
  /**
   * Alias of IsValidDRDoc
   */
  IsDocAlgorithmValidate as DocAlgorithmValidate,
};
