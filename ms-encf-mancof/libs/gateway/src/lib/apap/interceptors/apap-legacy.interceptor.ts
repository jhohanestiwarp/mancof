import { APP_INTERCEPTOR, HttpAdapterHost, ModuleRef } from '@nestjs/core';
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import jwtDecode from 'jwt-decode';
import { CLS_ID, ClsService } from 'nestjs-cls';
import { SWAGGER, ITokenManager, IBusinessGateway, IEncryptor, DummyInterceptor, EventManagerService } from '@ms-encf-mancof/business';
import { ConfigService } from '@nestjs/config';
import { RpcException } from '@nestjs/microservices';
import { v4 } from 'uuid';
import { RpcArgumentsHost } from '@nestjs/common/interfaces';

@Injectable()
export class ApapLegacyInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ApapLegacyInterceptor.name);

  private readonly encryptor: IEncryptor;
  private readonly tokenManager: ITokenManager;

  private putRoutes: [];

  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly cls: ClsService,
    private readonly ems: EventManagerService,
    private readonly config: ConfigService,
    private readonly modulRef: ModuleRef
  ) {
    this.notice();
    this.encryptor = this.ems.encryptor;
    this.tokenManager = this.ems.tm;
  }
  onModuleInit() {
    this.getPutRoutes();
  }

  private getPutRoutes() {
    const app = this.httpAdapterHost;
    if (this.putRoutes?.length > 0 || app.httpAdapter == undefined) return;

    const server = app.httpAdapter['instance'];

    const router = server._router;

    const existingRoutes: [] = router.stack
      .filter((item) => {
        return (
          item.keys?.length > 0 &&
          item.route !== undefined &&
          item.route.path !== '/api/*' &&
          item.route.methods.put == true
        );
      })
      .map((routeObj) => {
        return {
          route: {
            keys: routeObj.keys,
            path: routeObj.route?.path,
          },
        };
      });
    this.putRoutes = [...existingRoutes];
  }

  private notice() {
    console.log(
      '\x1b[33;1m%s\x1b[0m',
      '---------------------- ' +
      `The ${ApapLegacyInterceptor.name} is ON` +
      ' ----------------------'
    );
  }

  private async rpcScope(body: (payload?) => Promise<void>, data) {
    await this.cls.run(async () => {
      this.cls.resolveProxyProviders();
      this.cls.setIfUndefined(CLS_ID, v4());

      const headers = data?.headers || {};
      // Verifica si "payload.headers.codeUser" existe
      const { username } = this.setUser(headers);

      if (username == undefined) {
        throw new RpcException('Nombre de usuario es inválido');
      }

      this.cls.set(`identity`, {
        username,
      });

      await body?.call(this, data);
    });
  }

  private setUser(headers: any) {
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
    const urlToIgnore = context.getArgByIndex(0)?.originalUrl;
    const urlToIgnoreList: string[] = this.config
      .get('PATH_TO_IGNORE')
      ?.split(';');
    if (urlToIgnoreList?.includes(urlToIgnore)) {
      return this.ignoreEncryptWorkflow(context, next);
    }
    const operation = this[context.getType()].bind(this, context, next);
    return operation != undefined ? operation() : Promise.resolve(of([]));
  }

  ignoreEncryptWorkflow(host: ExecutionContext, next: CallHandler) {
    return next.handle();
  }

  decryptData(data) {
    try {
      data = this.encryptor.decrypt(decodeURIComponent(data));
    } catch (error) {
      if ((error.message as string).includes('invalid encoding')) {
        data = this.encryptor.decrypt(data?.replace(/ /g, '+'));
      }
    }

    return data;
  }

  private buildData(rpcHost: RpcArgumentsHost) {
    const ctx = rpcHost.getContext();
    const message = rpcHost.getData();
    let result;

    if (ctx.isUncrypted == true){
      return result;
    }

    // rpc
    if (ctx.isEventHandler != true) {
      result = this.decryptData(message);
      return result;
    }

    // eventos
    const dataDescrypted = (result = this.decryptData(message.data));

    let { data, headers = undefined } = dataDescrypted;

    headers = {
      ...(headers ?? {}),
      ...(message.headers ?? {}),
      ...(data.headers ?? {}),
    };

    headers = this.setUser(headers);

    let token = message.token ?? headers?.token ?? dataDescrypted?.token;
    const userInfo = jwtDecode(token);

    headers.username || (headers.username = (userInfo && userInfo["preferred_username"]) ?? undefined)

    if (!data) {
      data = dataDescrypted.value;
    }

    result = {
      payload: {
        data,
      },
      headers,
      _metas: message._metas,
    };

    return result;
  }

  // Formatear a time de node
  padTime (time){

    time = time.toString();
    if(time.length < 13){
      time = time.padEnd(13, "0");
    }

    return Number(time);
  }

  async rpc(host: ExecutionContext, next: CallHandler) {
    const rpcHost = host.switchToRpc();

    let data = this.buildData(rpcHost);

    const ctx = rpcHost.getContext();
    let { payload, headers, token } = data;

    token = (headers && headers.token) || token;

    const tokenIsValid = !token ? false : await this.tokenManager
        .validateToken(token)
        .catch((err) => {
          console.log(err);
        });
    data['isValidToken'] = true;
    /*try{
      const infoToken : any = (token) ?  jwtDecode(token) : null;
      const At = (infoToken) ? new Date(this.padTime(infoToken.azp)) : null;
      console.log(`_____________________________________________${DateTime.now().toFormat('yyyy-MM-dd HH:m:ss')}_____________________________________________`);
      console.log("Azp ==>", (infoToken) ?  infoToken.azp : "azp No exist");
      console.log("Iat ==>", (infoToken) ?  `${this.padTime(infoToken.iat)} - ${new Date(this.padTime(infoToken.iat))}`  : "iat No exist");
      console.log("Exp ==>", (infoToken) ?  `${this.padTime(infoToken.exp)} - ${new Date(this.padTime(infoToken.exp)) }` : "At No exist");
      console.log("_____________________________________________________________________________________________________________");
    }catch(e){}*/
    // azp
    if (tokenIsValid == false) {
      data['isValidToken'] = false;
      // throw new RpcException('Token es inválido');
    }

    if (payload) {
      data.data = payload.data;
      data.headers = headers;
      delete data.payload;
      delete data.action;
      if (data.headers)
        delete data.headers.token;
    }

    const response = {
      result: {
        data: undefined,
        headers: {
          ...data.headers,
          token,
        },
      },
    };

    try {
      const controller = host.getClass();
      const ctrlRef = this.modulRef.get(controller, { strict: false });

      await this.rpcScope(async (payload) => {
        response.result.data = await ctrlRef[host.getHandler().name](payload);
      }, data);
    } catch (err) {
      response.result.data = err.message;
    } finally {
      response.result.headers.token = await this.ems.refreshToken();
    }

    return of(ctx.isUncrypted == true ? response : this.encryptor.encrypt(response));
  }

  async http(host: ExecutionContext, next: CallHandler) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest();

    const { test, token, noEncrypt } = await this.context(
      req
    );

    await this.setIdentity(token, { url: req.url, test });

    if (noEncrypt == true && !test) {
      return await this.ignoreEncryptWorkflow(host, next);
    }

    // Method Post
    if (!!req.body.data && !test) {
      req.body = this.decryptData(req.body.data);
    }

    // Method Get
    if (!!req.query.data) {
      req.query = this.decryptData(req.query.data);
    }

    // Route params
    const [incommingMessage] = host.getArgs();
    if (Object.getOwnPropertyNames(incommingMessage.params ?? {}).length > 0) {
      const params = incommingMessage.params;

      req.params = Object.getOwnPropertyNames(params)
        .map((param) => {
          const paramValue = req.params[param];
          const data = this.decryptData(paramValue);
          return { [param]: data };
        })
        .reduce((agg, curr) => {
          return { ...agg, ...curr };
        }, {});
    }

    return next.handle().pipe(
      map((result) => {
        if (req.url.includes('/api/sap/test')) {
          return result;
        }

        return (
          (result != undefined &&
            (result = { data: this.encryptor.encrypt(result) })) ||
          result
        );
      })
    );
  }

  async setIdentity(token: string, { url, test }) {
    const exp_default = new Date();
    exp_default.setHours(exp_default.getHours() + 10);
    const userData =
      test
        ? {
          email: 'johndoe@apap.com.do',
          name: 'John Doe',
          preferred_username: 'johndoe',
          exp: exp_default.getTime() * 1000,
        }
        : (jwtDecode(token) as any);
    const { exp, email, name, preferred_username: username } = userData;

    this.cls.set('expirationTime', exp);
    this.cls.set(`username`, username);
    this.cls.set(`identity`, {
      email,
      name,
      username,
    });

    if (String(url).startsWith('/api/auth/permissions')) {
      let permissions = [];
      try {
        const module = await this.tokenManager.getPermission(token, undefined);
        permissions =
          module?.authorization
            ?.filter((a) => a.moduleName === this.config.get('KEYCLOAK_CLIENT'))
            .flatMap((x) =>
              x.permissions.map((p) => ({ rsname: p.rsname, scopes: p.scopes }))
            ) || [];
      } catch (e) {
        if (!test) this.logger.warn(e.message, e.stack);
      }

      this.cls.set(
        'permissions',
        permissions.filter((p) => p.rsname != 'Default Resource') || []
      );
    }
  }

  private async context(req) {
    const headers = req.headers;
    const token = req.headers.token;


    /**
     * Se aceptará data no encriptada si procede de swagger o la variable de entorno NO_ENCRYPT se establece en true
     */
    const noEncrypt =
      headers[SWAGGER.HEADER_NAME] && headers.test == true || this.config.get('NO_ENCRYPT') == 'true';

    return {
      test: headers.test,
      token,
      /**
       * Se aceptará data no encriptada si procede de swagger o la variable de entorno NO_ENCRYPT se establece en true
       */
      noEncrypt,
    };
  }
}

export const ApapInterceptorProvider = {
  provide: APP_INTERCEPTOR,
  inject: [HttpAdapterHost, ClsService, IBusinessGateway, ConfigService, ModuleRef],
  useFactory(httpAdapterHost, cls, agm, config: ConfigService, moduleRef: ModuleRef) {
    const isLocal = config.get("ENVIRONMENT") == "local";

    return isLocal ? new DummyInterceptor(cls) : new ApapLegacyInterceptor(httpAdapterHost, cls, agm, config, moduleRef);
  }
}
