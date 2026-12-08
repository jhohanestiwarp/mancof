export function removeNullOrUndefined<T extends object>(obj: T): { [K in keyof T as Exclude<T[K], undefined | null> extends never ? never : K]: T[K] } {
  const result = {} as { [K in keyof T as Exclude<T[K], undefined | null> extends never ? never : K]: T[K] };
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && obj[key] !== undefined && obj[key] !== null) {
      result[key as any] = obj[key] as any;
    }
  }
  return result as any;
}
