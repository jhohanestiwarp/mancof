import { APP_INTERCEPTOR, ModuleRef } from '@nestjs/core';
import {
  Injectable,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { CLS_ID, ClsService } from 'nestjs-cls';
import {
  IBusinessGateway,
  DummyInterceptor,
  RejectRpcException,
  AppLoggerService,
  getSafeErrorMetadata,
} from '@ms-encf-mancof/business';
import { ConfigService } from '@nestjs/config';
import { RmqContext } from '@nestjs/microservices';
import { v4 } from 'uuid';
import { ApapBaseInterceptor } from './apap-base.interceptor';
import { isObservable, of } from 'rxjs';

@Injectable()
export class ApapRpcInterceptor extends ApapBaseInterceptor {

  constructor(
    cls: ClsService,
    agm: IBusinessGateway,
    config: ConfigService,
    private readonly modulRef: ModuleRef,
    private readonly appLogger: AppLoggerService,
  ) {

    super(new Logger(ApapRpcInterceptor.name), cls, agm, config);
  }

  protected notice() {
    console.log(
      '\x1b[33;1m%s\x1b[0m',
      '---------------------- ' +
      `The ${ApapRpcInterceptor.name} is ON` +
      ' ----------------------'
    );
  }


  async rpc(context: ExecutionContext, next: CallHandler) {

    const host = context.switchToRpc();

    const ctx = host.getContext<RmqContext>();

    let hostData = host.getData();
    let { data } = hostData;
    data = await this.decrypt(data);
    const operation = context.getHandler().name || 'rabbitmq_message';
    const correlationId = this.cls.getId() || v4();
    const startedAt = Date.now();
    this.appLogger.siem({
      event: 'mancof_rmq_processing_started',
      transport: 'rmq',
      operation,
      status: 'started',
      correlationId,
    });

    const controller = context.getClass();
    const ctrlRef = this.modulRef.get(controller, { strict: false });

    const response$ = await this.cls.run(async () => {
      await this.cls.resolveProxyProviders();
      this.cls.set(CLS_ID, v4());
      this.cls.set("indentity", {
        username: data.user
      });

      const handler = context.getHandler();

      let result;

      const channel = ctx.getChannelRef();
      const originalMessage = ctx.getMessage();

      let status: 'rejected' | 'succeeded' | 'failed' = 'succeeded';
      try {
        result = await handler.call(ctrlRef, data, ctx);
      } catch (exception) {
        // @remind falta preparar el rpcexception que manejara este tipo de escenario
        // donde le digo a rabbit que rechazo el mensaje pero que lo encole nuevamente para ser procesado
        status = (exception as RejectRpcException).code == 'rejected' ? "rejected" : "failed";
        const error = getSafeErrorMetadata(exception);
        this.appLogger.siem({
          event: 'mancof_rmq_processing_failed',
          transport: 'rmq',
          operation,
          status: 'failed',
          durationMs: Date.now() - startedAt,
          correlationId,
          ...error,
        });
        throw exception;
      } finally {
        if (status === 'succeeded') {
          this.appLogger.siem({
            event: 'mancof_rmq_processing_succeeded',
            transport: 'rmq',
            operation,
            status: 'success',
            durationMs: Date.now() - startedAt,
            correlationId,
          });
        }
        if (status == "succeeded")
          channel.ack(originalMessage);
        else
          channel.nack(originalMessage, status == "rejected", false);
/*
        const terminal = {
          rejected: 'warn',
          failed: 'error',
          succeeded: 'info'
        }

        console[terminal[status]](`${pattern} procesado`, status + "-" + Date.now());
         */
      }

      const response$ = isObservable(result) ? result : of({ ...(result || {}) });
      return response$;
    });

    return response$;
  }
}

export const ApapRpcInterceptorProvider = {
  provide: APP_INTERCEPTOR,
  inject: [ClsService, IBusinessGateway, ConfigService, ModuleRef, AppLoggerService],
  useFactory(cls, agm, config: ConfigService, moduleRef: ModuleRef, appLogger: AppLoggerService) {
    const isLocal = config.get("ENVIRONMENT") == "local";

    return isLocal ? new DummyInterceptor(cls) : new ApapRpcInterceptor(cls, agm, config, moduleRef, appLogger);
  }
}
