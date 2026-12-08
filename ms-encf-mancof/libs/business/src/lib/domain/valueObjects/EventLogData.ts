import { EventLogEntityDataType, OperationType } from "../types";

export interface EventLogData {
  /**
   * agrupa las operaciones de un unit of work
   */
  correlationId: string;
  operation: OperationType;
  username: string;
  entity: EventLogEntityDataType;
}
