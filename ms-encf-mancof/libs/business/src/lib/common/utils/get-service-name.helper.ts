import { Constructor, IBaseEntity } from "..";


export function getServiceName<T extends IBaseEntity>(entity: Constructor<T>) {
  return "Base" + entity.name + "Service";
}
