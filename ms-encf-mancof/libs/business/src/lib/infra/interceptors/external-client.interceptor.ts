import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  import { ClsService } from 'nestjs-cls';
  
  @Injectable()
  export class ExternalClientInterceptor implements NestInterceptor {
    constructor(private readonly cls: ClsService) {
      this.notice();
    }
  
    private notice() {
      console.log('\x1b[33;1m%s\x1b[0m', '---------------------- ' + `The ${ExternalClientInterceptor.name} is ON` + ' ----------------------');
    }
  
    async intercept(
      context: ExecutionContext, next: CallHandler
    ): Promise<Observable<any>> {
        return await this.checkHeader(context, next);
    }
  
    async checkHeader(context: ExecutionContext, next: CallHandler) {
        const payload = context.switchToHttp().getRequest().body;
        const headers = payload?.headers || {};

        // Verifica si "payload.headers.codeUser" existe
        const headerUser = headers.codigoUsuario ?? headers.codeUser ?? headers.userCode ?? headers.user;
        if (headerUser) {
            this.cls.set(`identity`, {
                username: headerUser,
            });
        }
  
      return next.handle();
    }
  }
  