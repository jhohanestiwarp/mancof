import { ClsStore } from "nestjs-cls";
import { EventLog } from "../../domain/entities/event-log.entity";

export interface TypedClsStore extends ClsStore {
  identity: {
    email: string,
    name: string,
    username: string
  };
  eventLog: EventLog[];
  QUERY_RUNNER_IN_TRANSACTION: unknown;
  expirationTime: number;
}
