export const groupBy = function <T>(arrayElements: Array<T>, keyName) {
  return arrayElements.reduce(function (rv, item: T) {
    (rv[item[keyName]] = rv[item[keyName]] || []).push(item);
    return rv;
  }, {});
};

export function range(start: number, end: number): Promise<number[]> {
  const diff = end - start;
  if (diff === 0) {
    return Promise.resolve([start]);
  }

  return new Promise(function (resolve) {
    const count = [start];
    while (count[count.length - 1] < end) {
      count.push(count[count.length - 1] + 1);
    }
    resolve(count);
  });
}

declare global {
  interface Array<T> {
    groupsOfSize(groupSize: number): T[][];

    groupBy<K>(
      groupKeyExtactor: (item: T, idx: number, group: T[], array: T[]) => any
    ): { [p: string | symbol]: T[] };
    groupBy(groupKeyExtactor: keyof T): { [p: string | symbol]: T[] };

    sortBy(sortValueExtactor: (item: T) => any, reverse?: boolean): T[];
    sortBy(groupKeyExtactor: keyof T, reverse?: boolean): T[];
    sortBy(
      sortValueExtactor: ((item: T) => any)[],
      reverse?: boolean | boolean[]
    ): T[];
    sortBy(groupKeyExtactor: (keyof T)[], reverse?: boolean | boolean[]): T[];

    distinct<K>(keyExtactor?: (item: T, idx: number, array: T[]) => any): T[];
    distinct(keyExtactor?: keyof T): T[];
  }
}

Array.prototype.groupsOfSize = function (n: number) {
  return [...Array(Math.ceil(this.length / n))].map((el, i) =>
    this.slice(i * n, (i + 1) * n)
  );
};

Array.prototype.groupBy = function <T>(
  keyExtactor: ((item: T, idx: number, group: T[], array: T[]) => any) | any
) {
  return this.reduce(function (group, item, idx, array) {
    let groupKey =
      typeof keyExtactor === 'function'
        ? keyExtactor(item, idx, group, array)
        : item[keyExtactor];
    groupKey = typeof keyExtactor === 'undefined' ? 'others' : groupKey;
    group[groupKey] = group[groupKey] || [];
    group[groupKey].push(item);
    return group;
  }, {});
};

Array.prototype.sortBy = function <T>(
  valueExtactor:
    | ((item: T) => any)
    | ((item: T) => any)[]
    | keyof T
    | (keyof T)[],
  reversedOrder: boolean | boolean[] = false
) {
  const extractors = Array.isArray(valueExtactor)
    ? valueExtactor
    : [valueExtactor];
  const orders = Array.isArray(reversedOrder)
    ? reversedOrder
    : extractors.map(() => reversedOrder);
  return this.sort((aItem, bItem) => {
    let aValue, bValue;
    for (let i = 0; i < extractors.length; i++) {
      const extractor = extractors[i];
      const reversed = orders[i];
      aValue =
        typeof extractor === 'function' ? extractor(aItem) : aItem[extractor];
      bValue =
        typeof extractor === 'function' ? extractor(bItem) : bItem[extractor];
      if (aValue < bValue) {
        return -1 * (reversed ? -1 : 1);
      } else if (aValue > bValue) {
        return 1 * (reversed ? -1 : 1);
      }
    }
    return 0;
  });
};

Array.prototype.distinct = function <T>(
  keyExtactor: ((item: T, idx: number, array: T[]) => any) | keyof T
) {
  if (!keyExtactor) return [...new Set(this)];
  const result = [];
  const map = new Map();
  for (let idx = 0; idx < this.length; idx++) {
    const item = this[idx];
    let key =
      typeof keyExtactor === 'function'
        ? keyExtactor(item, idx, this)
        : item[keyExtactor];
    if (!map.has(key)) {
      map.set(key, true);
      result.push(item);
    }
  }
  return result;
};
