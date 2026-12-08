import { FindOptionsOrder, FindOptionsRelations, FindOptionsWhere, Repository, DeepPartial, FindOptionsSelect } from "typeorm";
import { IBaseEntity, IPaginationResponseType, IPaginationType, IResponseType } from "../..";
import { Logger } from '@nestjs/common';


export interface IContractService<T extends IBaseEntity, CREATE_DTO> {

  readonly _repository: Repository<T>
  readonly logger: Logger;

  getAll(paginationDto: IPaginationType, where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>, relations?: FindOptionsRelations<T>, order?: FindOptionsOrder<T>, select?: FindOptionsSelect<T>): Promise<IPaginationResponseType<T>>;

  getAllWithoutPagination(where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>, relations?: FindOptionsRelations<T>, order?: FindOptionsOrder<T>): Promise<IResponseType<T>>;

  get(where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>, relations?: FindOptionsRelations<T>): Promise<T>;

  createOne(dto: CREATE_DTO, relations?: FindOptionsRelations<T>): Promise<T>

  createMany(...dtos: CREATE_DTO[]): Promise<(T & CREATE_DTO)[]>

  edit(where: FindOptionsWhere<T>[] | FindOptionsWhere<T>, dto: DeepPartial<CREATE_DTO>, relations?: FindOptionsRelations<T>): Promise<T>

  editEntity(entity: T, dto: DeepPartial<CREATE_DTO>): Promise<T>

  editMany(where: FindOptionsWhere<T>[] | FindOptionsWhere<T>, dto: DeepPartial<CREATE_DTO>, relations?: FindOptionsRelations<T>): Promise<T[]>

  editManyEntities(entity: T[], dto: DeepPartial<CREATE_DTO>): Promise<T[]>

  delete(id: number): Promise<T>
}
