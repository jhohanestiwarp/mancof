import Validator from 'xsd-schema-validator';
import { HttpException, HttpStatus } from '@nestjs/common';
import { join } from 'path';

export async function validateXML(xmlData: string, taxType: string, path: string) {
    

    const taxTypeFile = (/^\d+$/.test(taxType)) ? `e-CF_${taxType}.xsd` : `${(taxType).toLocaleLowerCase()}.xsd`;
    const xsdData = join(path, `tax_receipt/xsd/${taxTypeFile}`);

    const validation = await new Promise<string|boolean>((resolve) => {
        Validator.validateXML(xmlData, xsdData, (error, result) => {
            if(error){
                resolve(error.message);
            }else{
                resolve(result.valid);
            }
        });
    });

    if(validation != null && typeof validation == "string"){
        throw new HttpException(validation, HttpStatus.BAD_REQUEST);
    }

    return validation;
}

export function replaceSpecialCharacters(data: string){

    return data.replace(/&/g, "&#38;")
                .replace(/</g, "&#60;")
                .replace(/>/g, "&#62;")
                .replace(/"/g, "&#34;")
                .replace(/'/g, "&#39;");
}
