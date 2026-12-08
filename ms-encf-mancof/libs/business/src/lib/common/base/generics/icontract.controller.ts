import { FindOptionsWhere, FindOptionsRelations } from 'typeorm';
import { Request } from 'express';
import { IBaseEntity } from '../base-entity.interface';
import { IConsumeBaseService, PaginationResponseDto } from '../../../application';


export interface IContractController<T extends IBaseEntity, CREATE_DTO> {

  _service: IConsumeBaseService<T, CREATE_DTO>
  request: Request;

  prepareWhereDate(whereObj: FindOptionsWhere<T>, dateProp: string, dateValue: any | any[]): FindOptionsWhere<T>;
  prepareWhereObj(whereObj: FindOptionsWhere<T>): FindOptionsWhere<T>;
  prepareWhereParam(whereParam: string): Promise<FindOptionsWhere<T> | FindOptionsWhere<T>[]>;
  prepareUserWhere(whereJSON: FindOptionsWhere<T> | FindOptionsWhere<T>[], userColumnReplacer: (users: string[], where: FindOptionsWhere<T>, index?: number, array?: FindOptionsWhere<T>[]) => void): Promise<FindOptionsWhere<T> | FindOptionsWhere<T>[]>;

  getAll(skip: number, limit: number, keyword: string, where: string, relations: string): Promise<PaginationResponseDto<T>>;
  get(id: number, relations: string): Promise<T>
  create(input: CREATE_DTO, whereExists: FindOptionsWhere<T>, relations?: FindOptionsRelations<T>): Promise<T>;
  create_many(input: CREATE_DTO[]);
  edit(id: number, dto: CREATE_DTO, whereExists: FindOptionsWhere<T>);
  delete(id: number);
}
