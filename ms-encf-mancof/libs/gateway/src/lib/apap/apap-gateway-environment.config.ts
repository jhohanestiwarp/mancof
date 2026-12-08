import { IEventManagerOptions } from "@apap/event-manager/dist/rabbit-client/lib/interfaces";
import { IAuthConfigVars } from "./auth-config-vars.interface";

export const ApapGatewayEnvironmentConfig = () => {
  const evntMngr: Partial<IEventManagerOptions> = {
    emitAndWaitTimeout: 20000,
    url: process.env.EVENT_MNG_URL,
    logLevel: 'debug',
    logTransportMode: 'console',
    application: process.env.MQ_APPLICATION_NAME,
  };

  const keycloak: IAuthConfigVars = {
    KEYCLOAK_CLIENT: process.env.KEYCLOAK_CLIENT,
    KEYCLOAK_CLIENT_SECRET: process.env.KEYCLOAK_CLIENT_SECRET,
    KEYCLOAK_PUBLIC_KEY: process.env.KEYCLOAK_PUBLIC_KEY,
    KEYCLOAK_REALM: process.env.KEYCLOAK_REALM,
    KEYCLOAK_USER_NAME: process.env.KEYCLOAK_USER_NAME,
    KEYCLOAK_USER_PASSWORD: process.env.KEYCLOAK_USER_PASSWORD,
    PRIVATE_KEY: process.env.PRIVATE_KEY,
    PUBLIC_KEY: process.env.PUBLIC_KEY,
  };

  return {
    evntMngr,
    keycloak
  };
}
