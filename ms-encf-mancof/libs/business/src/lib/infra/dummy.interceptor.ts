import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, map, of } from 'rxjs';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class DummyInterceptor implements NestInterceptor {
  constructor(private readonly cls: ClsService) {
    this.notice();
  }

  private notice() {
    console.log('\x1b[33;1m%s\x1b[0m', '---------------------- ' + `The ${DummyInterceptor.name} is ON` + ' ----------------------');
  }

  async intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Promise<Observable<any>> {

    const operation = this[context.getType()].bind(this, context, next);
    return operation != undefined ? operation() : Promise.resolve(of([]));
  }

  async rpc(host: ExecutionContext, next: CallHandler) {
    return next.handle();
  }

  async http(host: ExecutionContext, next: CallHandler) {
    const exp_default = new Date();
    exp_default.setHours(exp_default.getHours() + 10);
    const {
      exp,
      email,
      name,
      preferred_username: username,
    } = {
      email: 'johndoe@apap.com.do',
      name: 'John Doe',
      preferred_username: 'johndoe',
      exp: exp_default.getTime() * 1000,
    };

    this.cls.set('expirationTime', exp);
    this.cls.set(`username`, username);
    this.cls.set(`identity`, {
      email,
      name,
      username,
    });

    this.cls.set('permissions', []);

    return next.handle();
  }
}
