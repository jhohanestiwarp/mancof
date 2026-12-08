import { ValueTransformer } from 'typeorm';

function isNullOrUndefined<T>(
  obj: T | null | undefined
): obj is null | undefined {
  return typeof obj === 'undefined' || obj === null;
}

export const NumericColumnTransformer = {
  from(value: string): number | null {
    if (!isNullOrUndefined(value)) {
      const res = parseFloat(value);
      if (isNaN(res)) {
        return null;
      } else {
        return res;
      }
    }
    return null;
  },
  to(value: string): string {
    return isNullOrUndefined(value) ? null : value;
  },
};
