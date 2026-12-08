import { FindOptionsOrder, FindOptionsRelations, FindOptionsWhere, Repository, DeepPartial, FindOptionsSelect } from "typeorm";
import { Request } from 'express';
import { PaginationDto, PaginationResponseDto, ResponseDto } from "../dtos";
import { IContractService, IBaseEntity } from "../../common";
import { Logger } from '@nestjs/common';


export abstract class IConsumeBaseService<T extends IBaseEntity, CREATE_DTO> implements IContractService<T, CREATE_DTO> {
  readonly _repository: Repository<T>
  readonly request: Request
  readonly logger: Logger;

  abstract getAll(paginationDto: PaginationDto, where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>, relations?: FindOptionsRelations<T>, order?: FindOptionsOrder<T>, select?: FindOptionsSelect<T>): Promise<PaginationResponseDto<T>>;

  abstract getAllWithoutPagination(where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>, relations?: FindOptionsRelations<T>, order?: FindOptionsOrder<T>): Promise<ResponseDto<T>>;

  abstract get(where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>, relations?: FindOptionsRelations<T>, messageError?: string): Promise<T>;

  abstract createOne(dto: CREATE_DTO, relations?: FindOptionsRelations<T>): Promise<T>

  abstract createMany(...dtos: CREATE_DTO[]): Promise<(T & CREATE_DTO)[]>

  abstract edit(where: FindOptionsWhere<T>[] | FindOptionsWhere<T>, dto: DeepPartial<CREATE_DTO>, relations?: FindOptionsRelations<T>): Promise<T>

  abstract editEntity(entity: T, dto: DeepPartial<CREATE_DTO>): Promise<T>

  abstract editMany(where: FindOptionsWhere<T>[] | FindOptionsWhere<T>, dto: DeepPartial<CREATE_DTO>, relations?: FindOptionsRelations<T>): Promise<T[]>

  abstract editManyEntities(entity: T[], dto: DeepPartial<CREATE_DTO>): Promise<T[]>

  abstract delete(id: number): Promise<T>
}
