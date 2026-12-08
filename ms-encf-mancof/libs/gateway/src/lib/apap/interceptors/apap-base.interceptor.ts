import {
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { ITokenManager, IBusinessGateway, IEncryptor } from '@ms-encf-mancof/business';
import { ConfigService } from '@nestjs/config';
import { ClsService } from 'nestjs-cls';

export abstract class ApapBaseInterceptor implements NestInterceptor {
  protected readonly encryptor: IEncryptor;
  protected readonly tokenManager: ITokenManager;

  constructor(
    protected readonly logger: Logger,
    protected readonly cls: ClsService,
    protected readonly agm: IBusinessGateway,
    protected readonly config: ConfigService,
  ) {
    this.notice();
    this.encryptor = agm.encryptor;
    this.tokenManager = agm.tokenManager;
  }

  protected abstract notice();

  protected setUser(headers: any) {
    headers.username =
      headers.usuariocodigo ??
      headers.usuarioCodigo ??
      headers.codigousuario ??
      headers.codigoUsuario ??
      headers.codeuser ??
      headers.codeUser ??
      headers.usercode ??
      headers.userCode ??
      headers.username ??
      headers.userName ??
      headers.user;

    delete headers.usuariocodigo;
    delete headers.usuarioCodigo;
    delete headers.codigousuario;
    delete headers.codigoUsuario;
    delete headers.codeuser;
    delete headers.codeUser;
    delete headers.usercode;
    delete headers.userCode;
    delete headers.userName;
    delete headers.user;

    return headers;
  }

  async intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Promise<Observable<any>> {

    const opName = context.getType();
    const operation = this[opName]?.bind(this, context, next);
    return operation && operation();
  }

  protected ignoreEncryptWorkflow(host: ExecutionContext, next: CallHandler) {
    return next.handle();
  }

  protected decrypt(data) {
    try {
      data = this.encryptor.decrypt(decodeURIComponent(data));
    } catch (error) {
      if ((error.message as string).includes('invalid encoding')) {
        data = this.encryptor.decrypt(data?.replace(/ /g, '+'));
      }
    }

    return data;
  }

  protected async validateToken(token) {

    if (!token)
      return false;

    const result = await this.tokenManager
      .validateToken(token)
      .catch((err) => {
        console.error(err);
        return false;
      });

    return result;
  }
}
