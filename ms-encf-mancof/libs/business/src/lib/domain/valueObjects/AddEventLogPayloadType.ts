import { OperationType, EventLogEntityDataType } from "../types";

export interface AddEventLogPayloadType {
  operation: OperationType;
  data: EventLogEntityDataType;
  entityName?: string;
}
