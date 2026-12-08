import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";
import { IBusinessGateway, IEncryptor } from "../infra";
import { ConfigService } from "@nestjs/config";

/**
 * El unico objetivo de este servicio es servir en LOCAL de alternativa a los unit-testings y swagger para probar.
 */
@Injectable()
export class ReplFeatureTestingService {
  encryptor: IEncryptor;
  constructor(agm: IBusinessGateway, private readonly config: ConfigService) {
    this.encryptor = agm.encryptor;
  }

  async encrypt(data) {
    const result = this.encryptor.encrypt(data);
    return result;
  }
}
