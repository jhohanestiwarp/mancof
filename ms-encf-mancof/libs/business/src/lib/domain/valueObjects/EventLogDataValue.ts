import { EventLogEntityDataType, OperationType } from '../types';
import { EventLogData } from './EventLogData';

export class EventLogDataValue implements EventLogData {
  correlationId: string;
  operation: OperationType;
  username: string;
  entity: EventLogEntityDataType;

  constructor(data: EventLogData) {
    // Validar que se recibe un objeto de tipo EventLogData
    if (!data)
      throw new Error('Data is required');
    // Validar que el objeto tiene todas las propiedades requeridas
    if (!data.correlationId || !data.operation || !data.username || !data.entity) {
      throw new Error('Data is not valid');
    }

    this.correlationId = data.correlationId;
    this.operation = data.operation;
    this.username = data.username;
    this.entity = data.entity;
  }
}
