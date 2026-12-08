export default {}

import { EventManagerService, SWAGGER } from '@ms-encf-mancof/business';
import { Injectable, CanActivate, ExecutionContext, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isNil } from 'lodash';

const INVALID_TOKEN = 'Token es invalido';

@Injectable()
export class ApapAuthTokenGuard implements CanActivate {
  private readonly logger = new Logger(ApapAuthTokenGuard.name);
  constructor(private readonly ems: EventManagerService, private readonly config: ConfigService) {
    ;
  }
  async canActivate(
    context: ExecutionContext,
  ) {

    if (this.legacyByPass(context)) {
      return true;
    }

    let token = await this.getToken(context);
    let isValid = await this.validateToken(token);

    isValid = await this.authRpc({ context, isValid });
    isValid = await this.authHttp({ context, isValid });

    return isValid;
  }

  async validateToken(token) {
    if (isNil(token))
      return false;

    const result = await this.ems.tm.validateToken(token).catch(() => false);


    if (result != true)
      this.logger.log(`Token invalido`);

    return result;
  }

  legacyByPass(context) {
    const host = context.switchToRpc();
    const ctx = host.getContext();
    // hacemos bypass a los legacy para que continue el interceptor
    return ctx.isLegacy == true;
  }

  async authRpc({ context, isValid }: { context: ExecutionContext, isValid: boolean }) {
    if (context.getType() != "rpc") {
      return isValid;
    }

    const host = context.switchToRpc();
    const ctx = host.getContext();

    if (isValid != true) {
      const channel = ctx.getChannelRef();
      const originalMsg = ctx.getMessage();

      channel.nack(originalMsg, false, false);

      // mensaje con clientProxy para responder validar token
      // throw new RpcException(INVALID_TOKEN + '-' + (originalMsg.properties?.correlationId || Date.now()));
    }
    return isValid;
  }

  async authHttp({ context, isValid }: { context: ExecutionContext, isValid: boolean }) {
    if (context.getType() != "http") {
      return isValid;
    }

    const urlToIgnore = context.getArgByIndex(0)?.originalUrl;
    const urlToIgnoreList: string[] = this.config.get('PATH_TO_IGNORE')?.split(';');
    if (urlToIgnore != undefined && urlToIgnoreList?.includes(urlToIgnore)) {
      return true;
    }

    if (isValid != true) {
      throw new UnauthorizedException(INVALID_TOKEN);
    }

    return isValid;
  }

  async getToken(context: ExecutionContext) {
    if (context.getType() == "rpc") {

      const scope = context.switchToRpc();
      const data = scope.getData();

      // console.log(data);
      return data.headers?.token;
    }

    if (context.getType() == "http") {
      const scope = context.switchToHttp();
      const request = scope.getRequest();

      if (this.isTest(request)) {
        await this.getTokenForTest(request.headers);
      }
      return request.headers.token;
    }
  }

  async isTest(req: any) {
    /* Comportamiento productivo predeterminado, a menos que sea literalmente 'false' */
    const isProd = this.config.get('PRODUCTION') != 'false';
    const isSwagger = this.isSwagger(req.headers);
    const isSapTest = this.isSapTest(req);
    return !isProd && (isSwagger || isSapTest);
  }

  isSapTest(req: any) {
    const result = String(req.url).startsWith('/api/sap/test');
    return result;
  }

  isSwagger(headers: any) {
    return !!headers[SWAGGER.HEADER_NAME];
  }

  private async getTokenForTest(headers: any) {
    const token = headers.token ?? headers.Authorization?.replace(/bearer/gi, '') ?? await this.ems.refreshToken();
    headers.token = token;
    headers.test = true;
  }
}
