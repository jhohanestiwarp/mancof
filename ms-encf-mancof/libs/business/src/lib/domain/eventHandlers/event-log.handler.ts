import { OnEvent } from '@nestjs/event-emitter';

import { TypedClsStore } from '../../common/base/typed-cls-store.interface';

import { ClsService } from 'nestjs-cls';
import { CONSTANT_EVENT_LOG } from '../../common/constants';

import { Injectable } from '@nestjs/common';
import { BaseEntity } from '../../common';

import { pickBy, isDate as _isDate, isEqual, transform } from 'lodash';
import { EntityManager, QueryRunner } from 'typeorm';
import { EventLog } from '../entities';
import { EventLogDataValue } from '../valueObjects/EventLogDataValue';
import { AddEventLogPayloadType } from '../valueObjects/AddEventLogPayloadType';
import { isDate } from 'class-validator';

import { v4 as uuid } from 'uuid';

function getPrimitiveProps(data: BaseEntity) {
  let result = pickBy(data, (value) => {
    return ((_isDate(value) || typeof value !== 'object') && typeof value !== 'function'
      && value !== null
      && value !== undefined);
  });

  result = transform(result, (result, value, key) => {
    if (_isDate(value) && isDate(value)) {
      result[key] = value.toISOString();
    } else {
      result[key] = value;
    }
  });

  return result as BaseEntity;
}


@Injectable()
export class EventLogEventHandler {
  private readonly eventLog: Record<string, EventLog[]> = {};

  constructor(
    private readonly manager: EntityManager,
    private readonly cls: ClsService<TypedClsStore>) {
  }

  @OnEvent(CONSTANT_EVENT_LOG.EVENT_LOG_ADDED)
  add({ operation, data, entityName }: AddEventLogPayloadType) {
    const correlationId = this.cls.getId() ?? `background-${uuid()}`;
    const context = this.cls.get();
    const { identity = {} as any } = context ?? {};

    const username = identity.username ?? "system";

    if (entityName == undefined) {
      throw Error('El entityName es requerido');
    }

    data = data as BaseEntity;

    // filtra las propiedades primitivas
    const entity = getPrimitiveProps(data as BaseEntity);

    const event: Partial<EventLog> = {
      entityName,
      correlationIds: [correlationId],
      recordId: data.id,
      data: [new EventLogDataValue({
        entity,
        correlationId,
        operation,
        username
      })]
    };


    this.eventLog[correlationId]
      = [...(this.eventLog[correlationId] ?? []), event as EventLog];
  }

  getRepo() {
    const qr = this.cls?.get()?.QUERY_RUNNER_IN_TRANSACTION as QueryRunner;
    const manager = qr?.manager ?? this.manager;
    const repo = manager.getRepository(EventLog);
    return repo;
  }

  @OnEvent(CONSTANT_EVENT_LOG.EVENT_LOG_COMMITTED)
  async save() {

    const repo = this.getRepo();
    const evLogs = { ...this.eventLog };

    for (const key in evLogs) {

      delete this.eventLog[key];

      if (Object.prototype.hasOwnProperty.call(evLogs, key)) {
        const eventLogs = evLogs[key];

        // se crea filtro para consultar de la base datos todos los posibles registros existentes
        const or = [...new Set(eventLogs.map(({ entityName, recordId }) => ({ entityName, recordId })))];

        // se consulta a la base datos
        const dbEvntLogs = await repo.findBy(or);

        // sirve para cachear los resultados en memoria
        const cacheEvntLogs: EventLog[] = [];

        for (let index = 0; index < eventLogs.length; index++) {
          const eventLogToAdd = eventLogs[index];

          // se filtra primero en la cache y de no existir entonces consulta la base datos.
          this._save(cacheEvntLogs, dbEvntLogs, eventLogToAdd);
        }

        // insertamos todos los eventos en un solo transaction a la base datos
        try{
          await repo.save(cacheEvntLogs);
        }catch(e){
          //console.log("no logged:", JSON.stringify(cacheEvntLogs));
        }

      }
    }
  }

  private _save(cacheEvntLogs: EventLog[], dbEvntLogs: EventLog[], eventLogToAdd: EventLog) {
    let evntlog: EventLog = cacheEvntLogs.find(cacheEl => cacheEl.recordId == eventLogToAdd.recordId && cacheEl.entityName == eventLogToAdd.entityName) ?? dbEvntLogs.find(dbEl => dbEl.recordId == eventLogToAdd.recordId && dbEl.entityName == eventLogToAdd.entityName);

    let isNew = false;
    // de no existir evntlog entonces es nuevo y se crea a partir del eventLogToAdd
    if (!evntlog) {
      evntlog = this.getRepo().create(eventLogToAdd);
      evntlog.data ?? (evntlog.data = []);
      isNew = true;
    }

    // isEqual hace una comparacion profunda entre propiedades, si son identicas entonces devolveria true
    // deseamos insertar en el log solo cuando isEqual sea false
    if (isNew || isEqual(evntlog.data[evntlog.data.length - 1].entity, eventLogToAdd.data[eventLogToAdd.data.length - 1].entity) == false) {

      // si es nuevo ya evntlog contiene toda la informacion de eventLogToAdd
      if (isNew == false) {
        evntlog.correlationIds = [...eventLogToAdd.correlationIds, ...evntlog.correlationIds];
        evntlog.data = [...evntlog.data, ...eventLogToAdd.data];
        return;
      }

      // agregamos a la cache
      cacheEvntLogs.push(evntlog);
    }
  }
}
