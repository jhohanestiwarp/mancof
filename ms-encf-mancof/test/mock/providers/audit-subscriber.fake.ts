import { Injectable } from "@nestjs/common";
import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, SoftRemoveEvent, UpdateEvent } from "typeorm";
import { BaseEntity } from './../../../libs/business/src/index';


@Injectable()
@EventSubscriber()
export class AuditSubscriberFake implements EntitySubscriberInterface {
  constructor(
    datasource: DataSource,
  ) {
    datasource.subscribers.push(this);
  }

  listenTo() {
    return BaseEntity;
  }

  setProcessedBy(event: any) {
    event.entity.processedBy = 'system';
  }

  //befores
  async beforeInsert(event: InsertEvent<BaseEntity>) {
    this.setProcessedBy(event);
  }

  async beforeUpdate(event: UpdateEvent<BaseEntity>) {
    this.setProcessedBy(event);
  }

  async beforeSoftRemove(event: SoftRemoveEvent<BaseEntity>) {
    this.setProcessedBy(event);
  }
}
