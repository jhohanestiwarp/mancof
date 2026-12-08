import { BaseEntity, Constructor, diffEntities } from '../../common';
import { EventLog } from '../entities';
import { Repository } from 'typeorm';

export const EventLogRepository = {
  target: EventLog,
  async getLog<T extends BaseEntity>(this: Repository<EventLog>, entityClass: Constructor<T>, recordId: number) {
    const filter = {
      recordId,
      entityName: entityClass.name
    };

    const repo = this;
    const evntLog = await repo.findOneBy(filter);
    if (evntLog == undefined)
      return [];


    const entities = evntLog.data.map(fm => ({ ...fm.entity, correlationId: fm.correlationId }));

    const diffs = [entities[0]]; // Agrega la primera entidad al arreglo

    for (let i = 1; i < entities.length; i++) {
      const prevEntity = diffs[diffs.length - 1];
      const currEntity = entities[i];

      const diff = diffEntities(prevEntity, currEntity);

      if (Object.keys(diff).length > 0) {
        // Agrega solo las propiedades diferentes
        diffs.push(diff);
      } else {
        // Agrega la entidad completa si no hay diferencias
        diffs.push(currEntity);
      }
    }

    // lifo (last in first out)
    return diffs.reverse();
  }
};
