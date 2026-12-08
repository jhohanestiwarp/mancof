type LiteralObject = Record<string, any>;

export interface IEncryptor {
  decrypt(data: string);
  encrypt(json: Record<string, any> | Record<string, any>[] | string);
}

export interface IEventManager {
  on(eventName: string, handler: (message: Record<string, any> & { data: any }) => Promise<any>, options?: Record<string, any>): any;
  emitAndWait(eventName: string, body: LiteralObject, emitterOptions?: LiteralObject): Promise<any>;
  emit(eventName: string, body: LiteralObject, options?: LiteralObject): any;
}

export interface ITokenManager {
  validateToken(token: string): Promise<boolean>;
  getPermission(...args): Promise<any>;
  getToken(): Promise<string>;
}

export abstract class IBusinessGateway {
  encryptor: IEncryptor;
  eventManager: IEventManager;
  tokenManager: ITokenManager;
}

export type PayloadEvent = {
  data: {
    data: Record<string, any> | string;
  }
  headers?: Record<string, any> & { token?: string };
  _metas?: Record<string, any>;
}
