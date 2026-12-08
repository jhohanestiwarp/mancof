import { APP_INTERCEPTOR, HttpAdapterHost, ModuleRef } from '@nestjs/core';
import {
  Injectable,
  ExecutionContext,
  CallHandler,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { catchError, map } from 'rxjs/operators';
import jwtDecode from 'jwt-decode';
import { ClsService } from 'nestjs-cls';
import { IBusinessGateway, DummyInterceptor, SWAGGER } from '@ms-encf-mancof/business';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import qs from 'qs';
import { ApapBaseInterceptor } from './apap-base.interceptor';

@Injectable()
export class ApapHttpInterceptor extends ApapBaseInterceptor {

  private putRoutes: [];

  private swaggerToken: string;

  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    cls: ClsService,
    agm: IBusinessGateway,
    config: ConfigService,
  ) {
    super(new Logger(ApapHttpInterceptor.name), cls, agm, config);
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

  protected notice() {
    console.log(
      '\x1b[33;1m%s\x1b[0m',
      '---------------------- ' +
      `The ${ApapHttpInterceptor.name} is ON` +
      ' ----------------------'
    );
  }

  async http(context: ExecutionContext, next: CallHandler) {
    const urlToIgnore = context.getArgByIndex(0)?.originalUrl;
    const urlToIgnoreList: string[] = this.config.get('PATH_TO_IGNORE')?.split(';');
    if (urlToIgnoreList?.includes(urlToIgnore)) {
      return this.ignoreEncryptWorkflow(context, next);
    }

    const ctx = context.switchToHttp();
    const req = ctx.getRequest();
    this.logger.debug('Request recibido');

    await this.swaggerAuth(req);
    const { isSwagger, isSapTest, token, noEncrypt, isSapTest1 } = await this.validateTokenFromRequest(req);

    await this.setIdentity(token, isSwagger, isSapTest, req);

    if (noEncrypt == true && !isSapTest) {
      return await this.ignoreEncryptWorkflow(context, next);
    }

    // Method Post
    if ((!!req.body.data && !isSapTest) || isSapTest1) {
      req.body = this.decrypt(req.body.data);
    }

    // Method Get
    if (!!req.query.data) {
      req.query = this.decrypt(req.query.data);
    }

    // Route params
    const [incommingMessage] = context.getArgs();
    if (Object.getOwnPropertyNames(incommingMessage.params ?? {}).length > 0) {
      const params = incommingMessage.params;

      req.params = Object.getOwnPropertyNames(params)
        .map((param) => {
          const paramValue = req.params[param];
          const data = this.decrypt(paramValue);
          return { [param]: data };
        })
        .reduce((agg, curr) => {
          return { ...agg, ...curr };
        }, {});
    }

    return next.handle().pipe(
      map((result) => {
        if (
          req.url == '/api/sap/test1' ||
          req.url == '/api/sap/test/send-invoice' ||
          req.url == '/api/sap/test/reserve-segment'
        )
          return result;
        return (
          (result != undefined &&
            (result = { data: this.encryptor.encrypt(result) })) ||
          result
        );
      }), catchError(err => {
        return Promise.reject(err);
      })
    );
  }

  async setIdentity(token: string, isSwagger?: boolean, isSapTest?: boolean, req?: any) {
    const exp_default = new Date();
    exp_default.setHours(exp_default.getHours() + 10);
    const userData =
      (isSwagger && !token) || isSapTest
        ? {
          email: 'johndoe@apap.com.do',
          name: 'John Doe',
          preferred_username: 'johndoe',
          exp: exp_default.getTime() * 1000,
        }
        : (jwtDecode(token) as any);

    const { exp, email, name, preferred_username: username } = userData;

    const headers = this.setUser(req.headers);

    this.cls.set('expirationTime', exp);
    this.cls.set(`username`, headers.username ?? username);
    this.cls.set(`identity`, {
      email,
      name,
      username,
    });

    if (String(req.url).startsWith('/api/auth/permissions')) {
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
        if (!isSwagger || !isSapTest) this.logger.warn(e.message, e.stack);
      }

      this.cls.set(
        'permissions',
        permissions.filter((p) => p.rsname != 'Default Resource') || []
      );
    }
  }

  private async validateTokenFromRequest(req) {
    const headers = req.headers;

    const isSwagger =
      req.headers[SWAGGER.HEADER_NAME] === 'true' &&
      this.config.get('PRODUCTION') == 'false';
    const isSapTest = String(req.url).startsWith('/api/sap/test');
    const isSapTest1 = String(req.url).startsWith('/api/sap/test1');

    const token =
      headers.token ?? headers.Authorization?.replace(/bearer/gi, '');

    if (!isSwagger && !token && !isSapTest) {
      throw new UnauthorizedException('Token no recibido');
    }

    const tokenIsValid =
      ((isSwagger && !token) || isSapTest) || await this.validateToken(token);

    if (!tokenIsValid) {
      throw new UnauthorizedException('Token inválido');
    }

    /**
     * Se aceptará data no encriptada si procede de swagger o la variable de entorno NO_ENCRYPT se establece en true
     */
    const noEncrypt =
      isSwagger == true || this.config.get('NO_ENCRYPT') == 'true';

    return {
      isSwagger,
      isSapTest,
      token,
      tokenIsValid,
      /**
       * Se aceptará data no encriptada si procede de swagger o la variable de entorno NO_ENCRYPT se establece en true
       */
      noEncrypt,
      isSapTest1
    };
  }

  private async swaggerAuth(req) {
    const axiosInstance: AxiosInstance = axios.create({
      baseURL: `${this.config.get('KEYCLOAK_BASE_URI')}`,
    });

    const headerName = SWAGGER.HEADER_NAME;
    const swaggerHeaderValue = req.header(headerName);

    if (!swaggerHeaderValue) return;

    if (await this.tokenManager.validateToken(this.swaggerToken)) {
      req.headers.token = this.swaggerToken;
      return;
    }

    let data = qs.stringify({
      client_id: 'portal-corporativo-frontend',
      username: this.config.get('KEYCLOAK_USER_NAME'),
      password: this.config.get('KEYCLOAK_USER_PASSWORD'),
      grant_type: 'password',
    });

    await axiosInstance
      .request({
        url: `/realms/digitalizacion/protocol/openid-connect/token`,
        method: 'POST',
        data: data,
      })
      .then((response) => {
        req.headers.token = response.data.access_token;
        this.swaggerToken = req.headers.token;
      })
      .catch((error) => { });
  }
}

export const ApapHttpInterceptorProvider = {
  provide: APP_INTERCEPTOR,
  inject: [HttpAdapterHost, ClsService, IBusinessGateway, ConfigService],
  useFactory(httpAdapterHost, cls, agm, config: ConfigService) {
    const isLocal = config.get("ENVIRONMENT") == "local";

    return isLocal ? new DummyInterceptor(cls) : new ApapHttpInterceptor(httpAdapterHost, cls, agm, config);
  }
}
