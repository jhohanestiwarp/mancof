export function diffEntities(prev: any, curr: any): any {
  const diff: any = {};

  for (const prop in curr) {
    if ((prop != 'id' && prev[prop] !== curr[prop])) {
      diff[prop] = curr[prop];
    }
  }

  return diff;
}
