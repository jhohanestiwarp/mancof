import { IEventManagerOptions } from '@apap/event-manager/dist/rabbit-client/lib/interfaces';
import { EventManager } from '@apap/event-manager';
import { TokenManager } from '@apap/token-manager';
import { TweetNaclEncrytor } from "@apap/encryptor";

import { ConfigService } from '@nestjs/config';
import { SsoConfiguration } from '@apap/token-manager/dist/interfaces';
import { Injectable } from '@nestjs/common';
import { IBusinessGateway } from '@ms-encf-mancof/business';

@Injectable()
export class ApapGateway extends IBusinessGateway {
  private readonly appName: string;
  constructor(private readonly configService: ConfigService) {
    super();

    this.appName = this.configService.get("MQ_APPLICATION_NAME");

    const options = this.configService.get<IEventManagerOptions>('evntMngr');
    const configKeycloak = this.configService.get("keycloak");

    const encryptor = new TweetNaclEncrytor({
      PRIVATE_KEY: configKeycloak.PRIVATE_KEY,
      PUBLIC_KEY: configKeycloak.PUBLIC_KEY
    });

    const eventManager = new EventManager(options);

    const ssoParameters: SsoConfiguration = {
      clientId: configKeycloak.KEYCLOAK_CLIENT,
      clientSecret: configKeycloak.KEYCLOAK_CLIENT_SECRET,
      publicKey: configKeycloak.KEYCLOAK_PUBLIC_KEY,
      password: configKeycloak.KEYCLOAK_USER_PASSWORD,
      realm: configKeycloak.KEYCLOAK_REALM,
      username: configKeycloak.KEYCLOAK_USER_NAME,
    };

    const tokenManager = new TokenManager(
      ssoParameters,
      eventManager as any
    );

    this.encryptor = Object.freeze(encryptor);
    this.eventManager = Object.freeze(eventManager);
    this.tokenManager = Object.freeze(tokenManager);
  }
}

export const ApapGatewayProvider = {
  provide: IBusinessGateway,
  useClass: ApapGateway
};
