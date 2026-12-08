import {
  RmqOptions,
  Server,
  ServerRMQ,
} from '@nestjs/microservices';

import { firstValueFrom, isObservable } from 'rxjs';
import { INestApplication } from '@nestjs/common';

import { EventManagerService, Transport } from '@ms-encf-mancof/business';

export class ApapCustomRMQServer extends Server {
  readonly transportId = Transport.APAP_CUSTOM_RMQ;
  readonly servers: Record<string, ServerRMQ> = {};

  constructor(
    private readonly options: RmqOptions['options'],
    public readonly app: INestApplication
  ) {
    super();
  }

  on<EventKey extends string = string, EventCallback extends Function = Function>(
    event: EventKey,
    callback: EventCallback
  ) {
    Object.values(this.servers).forEach((server) => server.on(event as never, callback as never));
  }

  unwrap<T>(): T {
    return this.servers as T;
  }

  async listen(
    callback: (err?: unknown, ...optionalParams: unknown[]) => void
  ) {
    const main = this;
    const { evm } = this.app.get(EventManagerService);

    function msgHandler(handler, { server, queue }: { server?, queue?} = {}) {
      return async (payload, context?) => {

        const observable = await handler(payload, { ...(context ?? {}), isEventHandler: handler.isEventHandler, isLegacy: true })
          .catch(
          (err) => {
            return err;
          }
        );

        const isObserved = isObservable(observable);
        const result = isObserved ? await firstValueFrom(observable) : observable;
        if (server && context) {
          const channel = context.getChannelRef();
          const message = context.getMessage();
          const replyTo = message.properties.replyTo;
          server.sendMessage(
            result,
            replyTo,
            message.properties.correlationId
          );

          server["noAck"] == false && channel.ack(message);
        }

        return result;
      };
    }

    const queueRegistered = [];
    this.messageHandlers.forEach(async (handler, queue) => {

      if (handler.extras.disabled == true) {
        console.debug("disabled:", queue)
        return;
      }

      console.log('\x1b[36;1m%s\x1b[0m', `enabled: ${handler.isEventHandler ? `evento ${process.env.MQ_APPLICATION_NAME}::` : 'rpc '}${queue}`);

      queueRegistered.push([queue, handler.isEventHandler]);

      // RPC
      if (!handler.isEventHandler) {
        const options = { ...this.options, queue };
        const server = new ServerRMQ(options);

        server.listen((err, params) => {
          const pattern = server['queue'];
          const messageHandler = main.getHandlerByPattern(pattern);

          if (server.getHandlerByPattern(pattern) == undefined) {
            server.addHandler(
              pattern,
              msgHandler(messageHandler, { server }),
              messageHandler.isEventHandler,
              messageHandler.extras
            );
          }

          callback();
        });

        this.servers[queue] = server;

        return;
      }

      // eventos
      evm.on(queue, msgHandler(handler, { queue }));
    });

    callback();
  }

  close() {
    for (const key in this.servers) {
      if (Object.prototype.hasOwnProperty.call(this.servers, key)) {
        const server = this.servers[key];
        try {
          server['close']();
        } catch (error) { }
      }
    }
  }
}
