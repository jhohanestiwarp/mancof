import { v4 } from 'uuid';
import jwtDecode from 'jwt-decode';
import { Injectable, Logger } from '@nestjs/common';
import { IBusinessGateway, IEncryptor, IEventManager, ITokenManager, PayloadEvent } from '../../infra';
import { EMIT_EVENT_NAMES, EMIT_EVENT_REPLYTO_NAMES } from '../../common';
import { ClsService } from 'nestjs-cls';
import { ObjectLiteral } from 'typeorm';
import { ConfigService } from '@nestjs/config';

type ListenerHandlers = {
  resolveHandler: (value: unknown) => void,
  rejectHandler: (value: unknown) => void,
};

/**
 * EventManager is injected as a singleton, so the events will register it at once
*/
@Injectable()
export class EventManagerService {
  private readonly logger = new Logger(EventManagerService.name);
  /**
   * Apap eventManager
   */
  public readonly evm: IEventManager;
  public readonly tm: ITokenManager;
  public readonly encryptor: IEncryptor;
  private events: Record<string, string> = {};
  private _listeners: {
    [x: string]: { [x: string]: ListenerHandlers };
  } = {};
  private _token: string;

  constructor(private readonly cls: ClsService, businessGateway: IBusinessGateway,private config:ConfigService) {
    this.evm = businessGateway.eventManager;
    this.tm = businessGateway.tokenManager;
    this.encryptor = businessGateway.encryptor;

    this.build();
  }

  private async build() {

    // Build the listeners stack
    Object.values(EMIT_EVENT_NAMES).forEach((_eventName) => {
      // No crear cola de respuesta adicional a esta cola en especifico que ya tiene su propia cola de respuesta
      if(_eventName as string !== 'GENERAR_ENCF_MASTER_DATA_TC'){ 
        this.events[_eventName] = EMIT_EVENT_REPLYTO_NAMES[_eventName] ?? `${_eventName}_RESPONSE`;
      }
    });

    this.addEvents(this.events);
  }

  private addEvents(events: Record<string, string>) {

    const eventCallBack = async function (message) {
      const _listeners = this._listeners;

      const { headers, ...msg } = message ?? {} as any;
      const listenerName = message._metas.name;
      const listener = _listeners[listenerName];
      let correlationId = headers?.correlationId;

      if (listener == undefined || Object.keys(listener).length <= 0) {
        return;
      }

      let handlers = listener[correlationId];

      if (handlers == undefined) {
      /**
       * Buscar replyTo registrado
       */
        let isFound = false;
        const findKey = Object.keys(listener);
        for (let i = 0; i < findKey.length; i++) {
          if (findKey[i].includes(listenerName)) {
            correlationId = findKey[i];
            isFound = true;
            handlers = listener[correlationId];
          }
        }

        if (isFound == false) {
          return;
        }
      }

      const { resolveHandler, rejectHandler } = handlers;

      try {
        resolveHandler(msg);
      } catch (e) {
        rejectHandler(e);
      }
      finally {
        delete _listeners[listenerName][correlationId];
      }

    };

    Object.entries(events).forEach(([name, replyTo]) => {
      this.evm.on(replyTo, eventCallBack.bind(this));
    });

  }

  /**
   * this method will encrypt your payload and if missing token puts one as well
   * justSend in option indicate that the payload is not waiting any answer
   */

  async emit(
    eventName: string,
    payload: ObjectLiteral & { data: any, token?: string, headers?: ObjectLiteral & { eventName?: string } } | PayloadEvent,
    option: ObjectLiteral & { eventToReply?: string } = {}
  ): Promise<{ data: string } | Record<string, any>> {

    await this.refreshToken();

    // set event to reply
    if (payload._metas?.replyTo && option?.justSend == undefined) {
      const events = {
        [eventName]: payload._metas?.replyTo
      }

      this.addEvents(events);
      this.events = { ...this.events, ...events };
    }
    option.eventToReply = this.events[eventName] || `${eventName}_RESPONSE`;

    const correlationId = (option?.justSend != true) ? option.eventToReply + "_" + (this.cls.getId() || v4()) : undefined;

    // set data if this is unencrypted
    // add metadata
    let data: any = typeof payload.data !== 'string' && {
      ...payload.data,
      token: this._token
    };

    // encrypted data if payload isn't
    data = (typeof payload.data === 'string' && payload.data) || this.encryptor.encrypt(data);

    payload = {
      ...payload,
      _metas: {
        replyTo: payload._metas?.replyTo ?? option.eventToReply,
        correlationId
      },
      headers: {
        ...payload.headers,
        token: this._token,
        correlationId
      },
      data,
    };

    if (option?.justSend == true) {
      this.evm.emit(eventName, payload);
      return;
    }

    const exec = new Promise((resolve, reject) => {

      if (this._listeners == undefined){
        this._listeners = {};
      }

      this._listeners = {
        ...this._listeners,
        [payload._metas.replyTo]: {
          ...this._listeners[payload._metas.replyTo],
          [correlationId]: {
            resolveHandler: resolve,
            rejectHandler: reject,
          }
        }
      };

      this.evm.emit(eventName, payload);
    });
    return exec;
  }

  public async refreshToken() {

    const minutesRemaining = await this.getTokenRemainingMinutes();

    const limitRemainingTime = +(this.config.get("MINUTES_REMAINING_TOKEN") || 15);
    if (minutesRemaining <= limitRemainingTime) {
      // el token es invalido o está a punto de expirar en 15 minutos o menos.
      this._token = await this.tm.getToken();
    }

    return this._token;
  }

  private async getTokenRemainingMinutes() {
    if (this._token == undefined) {
      this._token = await this.tm.getToken();
    }

    const { exp } = jwtDecode(this._token) as { exp: number; };

    const minutesRemaining = this.getRemainingMinutes(exp);

    // this.logger.debug(`el token en cache vence en ${minutesRemaining} minutos`);
    return minutesRemaining;
  }

  private getRemainingMinutes(exp:number) {

    const currentTimestamp = Math.floor(Date.now() / 1000);
    const secondsRemaining = exp - currentTimestamp;
    const minutesRemaining = secondsRemaining > 0 ? (secondsRemaining / 60) : 0;
    return Math.trunc(minutesRemaining);
  }

  async getPermission(token) {

    return this.tm.getPermission(token, undefined)
  }

}
