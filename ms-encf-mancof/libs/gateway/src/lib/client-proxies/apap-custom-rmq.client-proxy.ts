import {
  EventManagerService,
  IEncryptor,
} from '@ms-encf/business';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ClientProxy,
  ClientProxyFactory,
  ClientRMQ,
  ReadPacket,
  RmqOptions,
  WritePacket,
} from '@nestjs/microservices';
import { ClsService } from 'nestjs-cls';
import { Observable, from, of, switchMap } from 'rxjs';

@Injectable()
export class ApapCustomRMQClientProxy extends ClientProxy {
  private readonly list: Record<string, { client: ClientRMQ }>;
  readonly isEncrypt: boolean;
  readonly encryptor: IEncryptor;

  constructor(
    protected readonly options: RmqOptions['options'],
    private readonly ems: EventManagerService,
    private readonly config: ConfigService,
    private readonly cls: ClsService
  ) {
    super();
    this.list = {};
    this.isEncrypt =
      this.config.get('ENVIRONMENT') != 'local' ||
      this.config.get('NO_ENCRYPT') !== 'true';

    const { encryptor } = this.ems;
    this.encryptor = encryptor!;
  }

  async connect(): Promise<any> {
    console.log('connect');
  }

  async close() {
    console.log('close');
  }

  async dispatchEvent(packet: ReadPacket<any>): Promise<any> {
    return undefined;
  }

  protected publish(
    packet: ReadPacket<any>,
    callback: (packet: WritePacket<any>) => void
  ): () => void {
    throw new Error('Method not implemented.');
  }

  override send<TResult = any, TInput = any>(
    payload: any,
    data: TInput
  ): Observable<TResult> {
    const client = this.createInstance(payload.queue);

    // console.debug(`rpc: ${payload.queue}`);

    const messageObservable = from(this.encrypt(data));
    // Utilizamos switchMap para manejar la transformación de la promesa a Observable
    const result = messageObservable.pipe(
      switchMap((encryptedData) => {
        return client.send(payload.queue, encryptedData).pipe(
          switchMap((result) => {
            return of(this.isEncrypt ? this.decrypt(result) : result);
          })
        );
      })
    );

    return result;
  }

  decrypt(data: any): any {
    try {
      const result = this.encryptor.decrypt(data);
      return result;
    } catch (cause) {
      return cause;
    }
  }

  override emit<TResult = any, TInput = any>(
    pattern: any,
    _data: TInput
  ): Observable<TResult> {
    const result = this.ems.emit(pattern, _data as any);
    const observable = from(result);
    return observable as Observable<TResult>;
  }

  private async encrypt(data) {
    const isEncrypt = this.isEncrypt;

    if (isEncrypt == false) {
      return data;
    }

    const encryptor = this.encryptor;
    const token = await this.ems.refreshToken();

    const username = this.cls.get('username') || this.config.get('APP_NAME');

    const payload = {
      payload: {
        data,
      },
      token,
      headers: {
        username,
      },
    };

    const message = encryptor.encrypt(payload);
    return message;
  }

  private createInstance(queue: string) {
    if (this.list[queue] == undefined) {
      const options = this.options;

      this.list[queue] = {
        client: ClientProxyFactory.create({
          customClass: ClientRMQ,
          options: {
            ...options,
            queue,
          },
        }) as ClientRMQ,
      };
    }

    const client = this.list[queue].client;
    return client;
  }
}
