import { AnyConstructor, Constructor } from './constructor.factory';
export function createInstances<T extends AnyConstructor>(types: T[]): InstanceType<T>[] {
  return types.map((Type) => {
    return new Type();
  });
}

export function createInstance<T>(constructor: Constructor<T>, plainObj: any): T {
  const result = new constructor();
  Object.assign(result, plainObj);
  return result;
}
