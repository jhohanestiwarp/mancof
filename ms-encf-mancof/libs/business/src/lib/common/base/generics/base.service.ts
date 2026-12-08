/* eslint-disable no-prototype-builtins */
import { BadRequestException, Logger, NotFoundException, Type } from '@nestjs/common';
import {
  DeepPartial,
  EntityManager,
  FindOptionsOrder,
  FindOptionsRelations,
  FindOptionsSelect,
  FindOptionsWhere,
  Repository,
} from 'typeorm';

import { IPaginationType, Constructor, IBaseEntity, IResponseType, getLimitAndSkip, IPaginationResponseType, UNIQUE_ITEM } from '../..';
import { InjectEntityManager } from '@nestjs/typeorm';
import { IContractService } from './icontract-service.interface';


export function Service<
  T extends IBaseEntity,
  CREATE_DTO extends DeepPartial<T>
>(
  entity: Constructor<T>
):
  | Type<IContractService<T, CREATE_DTO>>
// | Type<IConsumeBaseService<T, CREATE_DTO>>
{
  class DataServiceHost implements IContractService<T, CREATE_DTO> {
    public _repository: Repository<T>;

    constructor(
      @InjectEntityManager() private readonly manager: EntityManager
    ) {
      this._repository = this.manager.getRepository(entity);
    }

    public readonly logger = new Logger(DataServiceHost.name);

    async getAllWithoutPagination(
      where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>,
      relations?: FindOptionsRelations<T>,
      order?: FindOptionsOrder<T>
    ): Promise<IResponseType<T>> {
      const [result, count] = await this._repository.findAndCount({
        where,
        order,
        relations,
      });
      return { count, result };
    }

    async getAll(
      paginationDto?: IPaginationType,
      where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>,
      relations?: FindOptionsRelations<T>,
      order?: FindOptionsOrder<T>,
      select?: FindOptionsSelect<T>,
    ): Promise<IPaginationResponseType<T>> {
      const { skip, limit } = getLimitAndSkip(paginationDto);

      const [result, count] = await this._repository.findAndCount({
        where,
        order,
        skip,
        select,
        take: limit,
        relations,
      });

      return { count, limit, skip: paginationDto.skip, result };
    }

    async get(
      where?: FindOptionsWhere<T>[] | FindOptionsWhere<T>,
      relations?: FindOptionsRelations<T>,
      messageError?: string
    ): Promise<T> {
      const entity = await this._repository.findOne({
        where: where,
        relations: relations,
      });
      if (!entity)
        throw new NotFoundException(messageError || 'Record Not Found');

      return entity;
    }

    async createOne(
      dto: CREATE_DTO,
      relations?: FindOptionsRelations<T>
    ): Promise<T> {
      const createdEntity = await this._repository.create(dto);
      try {
        const result = await this._repository.save(createdEntity);
        if (relations)
          return await this._repository.findOne({
            where: { id: result.id } as FindOptionsWhere<T>,
            relations: relations,
          });
        return result;
      } catch (error) {
        let { type, message } = error.driverError ?? {};
        message = error?.code === '23505' ? `${UNIQUE_ITEM}. ${error.detail ? "Valor unico: " + error.detail.match(/=(\(.+\))[\s](already exists.)$/)?.[1].trim() : ""}`  : message;
        throw new BadRequestException({ type, message });
      }
    }

    async createMany(...dtos: CREATE_DTO[]): Promise<(T & CREATE_DTO)[]> {
      const entities = dtos.map((dto) => {
        const createdEntity = this._repository.create(dto);
        return createdEntity;
      });

      const result: any = await this._repository.save(entities);
      return result;
    }

    async edit(
      where: FindOptionsWhere<T>[] | FindOptionsWhere<T>,
      dto: DeepPartial<CREATE_DTO>,
      relations?: FindOptionsRelations<T>
    ): Promise<T> {
      const entity = await this._repository.findOne({
        where: where,
        relations: relations
      });
      if (!entity) throw new NotFoundException('Record does not exist');
      return await this.editEntity(entity, dto);
    }

    async editEntity(entity: T, dto: DeepPartial<CREATE_DTO>): Promise<T> {
      if (!entity) return entity;
      Object.assign(entity, dto);
      try{
        return await this._repository.save(entity);
      }catch(error){
        let { type, message } = error.driverError ?? {};
        message = error?.code === '23505' ? `${UNIQUE_ITEM}. ${error.detail ? "Valor unico: " + error.detail.match(/=(\(.+\))[\s](already exists.)$/)?.[1].trim() : ""}`  : message;
        throw new BadRequestException({ type, message });
      }
    }

    async editMany(
      where: FindOptionsWhere<T>[] | FindOptionsWhere<T>,
      dto: DeepPartial<CREATE_DTO>,
      relations?: FindOptionsRelations<T>
    ): Promise<T[]> {
      const entities = await this._repository.find({
        where: where,
        relations: relations,
      });

      if (!entities || entities.length == 0) {
        throw new NotFoundException('Records not found');
      }
      return await this.editManyEntities(entities, dto);
    }

    async editManyEntities(
      entities: T[],
      dto: DeepPartial<CREATE_DTO>
    ): Promise<T[]> {
      if (!entities || entities.length == 0) return entities;
      entities.forEach((entity) => {
        Object.assign(entity, dto);
      });

      return await this._repository.save(entities);
    }

    async delete(id: number): Promise<T> {
      const where = { id } as FindOptionsWhere<T>;
      const deletedEntity = await this._repository.findOne({ where });
      if (!deletedEntity) throw new NotFoundException('Record does not exist');

      await this._repository.softRemove(deletedEntity);
      return deletedEntity;
    }
  }

  return DataServiceHost;
}
