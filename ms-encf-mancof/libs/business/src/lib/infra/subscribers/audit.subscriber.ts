import { Injectable } from "@nestjs/common";
import { ClsService, ClsServiceManager } from "nestjs-cls";
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, RemoveEvent, SoftRemoveEvent, TransactionCommitEvent, UpdateEvent } from "typeorm";

import { TypedClsStore, BaseEntity, CONSTANT_EVENT_LOG } from '../../common';
import { AddEventLogPayloadType, EventLog } from '../../domain';

@Injectable()
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  constructor(
    datasource: DataSource,
    private cls: ClsService<TypedClsStore>,
    private eventEmitter?: EventEmitter2
  ) {
    datasource.subscribers.push(this);
  }

  listenTo() {
    return BaseEntity;
  }

  async setProcessedBy(event: any) {

    if (event.metadata.propertiesMap["processedBy"] != "processedBy") {
      return;
    }

    const additionalData = event.queryRunner.data;

    const context = this.cls.get() ?? { identity: { username: additionalData?.username } };

    event.entity.processedBy = context.identity?.username ?? 'system';
  }

  //befores
  async beforeInsert(event: InsertEvent<BaseEntity>) {
    await this.setProcessedBy(event);
  }

  async beforeUpdate(event: UpdateEvent<BaseEntity>) {
    await this.setProcessedBy(event);
  }

  async beforeSoftRemove(event: SoftRemoveEvent<BaseEntity>) {
    await this.setProcessedBy(event);
  }

  // afters
  async afterInsert(event: InsertEvent<BaseEntity>) {
    this.eventLogAdded(event, { data: event.entity, operation: 'create' });
  }

  async afterUpdate(event: UpdateEvent<BaseEntity>) {
    // necesario para registrar en el eventlog el estado previo del objeto
    const before = event.databaseEntity;

    this.eventLogAdded(event, { data: before, operation: 'update' });
  }

  async afterSoftRemove(event: SoftRemoveEvent<BaseEntity>) {
    const before = event.databaseEntity;

    this.eventLogAdded(event, { data: before, operation: 'update-before-delete' });
  }

  async afterRemove(event: RemoveEvent<BaseEntity>) {
    const before = event.databaseEntity;

    this.eventLogAdded(event, { data: before, operation: 'update-before-delete' });
    this.eventLogAdded(event, { data: event.entity, operation: 'hard-delete' });
  }

  async afterTransactionCommit(event: TransactionCommitEvent): Promise<any> {
    this.eventEmitter.emit(CONSTANT_EVENT_LOG.EVENT_LOG_COMMITTED);
  }

  private eventLogAdded(event: InsertEvent<BaseEntity> | UpdateEvent<BaseEntity> | SoftRemoveEvent<BaseEntity>, payload: AddEventLogPayloadType) {

    if (event.metadata.propertiesMap["id"] != "id") {
      return;
    }

    if (event.metadata.name == EventLog.name || !this.eventEmitter)
      return;

    payload.entityName = event.metadata.name;

    if (event.queryRunner.isTransactionActive) {
      // se agrega un evenlog a la lista de eventos
      this.eventEmitter.emit(CONSTANT_EVENT_LOG.EVENT_LOG_ADDED, payload);
      return;
    }

    // se registra el eventlog de inmediato en la base datos si no es una operacion atomica;
    this.eventEmitter.emit(CONSTANT_EVENT_LOG.EVENT_LOG_SAVED, payload);
  }
}
