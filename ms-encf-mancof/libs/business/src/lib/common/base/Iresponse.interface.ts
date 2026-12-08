export class IResponseType<T> {
  result: Array<T>;
  count: number;
}

export interface IPaginationResponseType<T> extends IResponseType<T> {
  limit: number;
  skip: number;
  result: Array<T>;
  count: number;
}

