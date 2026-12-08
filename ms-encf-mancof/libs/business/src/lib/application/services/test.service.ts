import { DirUtils, IDGIIGateway } from "@ms-encf-mancof/business";
import { Injectable } from "@nestjs/common";
import { validateXML } from "../../common";

@Injectable()
export class TestService {


  constructor(
    private readonly du: DirUtils,
  ) {

  }
    /**
     * Validar que el documento XML manual con el XSD para validar que sea valido
     */
    async textXML(file, type: string): Promise<string> {

        const xml = file.buffer.toString('utf8');
        let validate: boolean | string;
        let error: string;

        try{

          const sharedDir = this.du.getShared();

          validate = await validateXML(xml, type, sharedDir);
        }catch(e){
            error = e.response;
        }

        if(!validate){
            return error;
        }

        return 'Documento valido';
    }

}
