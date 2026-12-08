import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  Body,
  ConflictException,
  Delete,
  Get,
  Inject,
  NotFoundException,
  InternalServerErrorException,
  Param,
  Post,
  Put,
  Query,
  Type,
} from '@nestjs/common';
import {
  FindOptionsOrder,
  FindOptionsWhere,
  FindOptionsRelations,
  Raw,
  Not,
  ArrayContains,
} from 'typeorm';
import { ApiBody, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { IContractController, Constructor, IBaseEntity, getServiceName } from '../../common';
import { IConsumeBaseService } from '../services';
import { PaginationResponseDto } from '../dtos';

type CustomFilterType = 'date' | 'datetime' | 'text' | 'string' | 'number';
type CustomFilterCriteria =
  | 'null'
  | 'is null'
  | 'equal'
  | '='
  | 'in'
  | 'between'
  | 'like'
  | 'ilike'
  | 'less'
  | '<'
  | 'lessOrEqual'
  | '<='
  | 'more'
  | '>'
  | 'moreOrEqual'
  | '>=';
type CustomFilter = {
  __type: CustomFilterType;
  criteria?: CustomFilterCriteria;
  value?: any | any[];
  not?: boolean;
};
type ExtendedBaseHttpControllerOptions = {
  canGet?: Boolean;
  canGetAll?: Boolean;
  canCreate?: Boolean;
  canCreateMany?: Boolean;
  canEdit?: Boolean;
  canDelete?: Boolean;
};
const defaultOptions: ExtendedBaseHttpControllerOptions = {
  canGet: true,
  canGetAll: true,
  canCreate: true,
  canCreateMany: true,
  canEdit: true,
  canDelete: true,
};
export function ExtendedBaseHttpController<T extends IBaseEntity, CREATE_DTO>(
  entity: Constructor<T>,
  dto: Constructor<CREATE_DTO>,
  options?: ExtendedBaseHttpControllerOptions,
): Type<IContractController<T, CREATE_DTO>> {
  const { 
    canGet, 
    canGetAll, 
    canCreate, 
    canCreateMany, 
    canEdit, 
    canDelete, 
  } = Object.assign({}, defaultOptions, options);

  function ShowByFilter(show: Boolean, decorator: MethodDecorator): MethodDecorator {
    return show ? decorator : (target) => { }
  }

  class Controller implements IContractController<T, CREATE_DTO> {
    constructor() { }
    @Inject(getServiceName(entity))
    public _service: IConsumeBaseService<T, CREATE_DTO>;

    @Inject(REQUEST)
    public request: Request;

    prepareWhereDate(
      whereObj: FindOptionsWhere<T>,
      dateProp: string,
      dateValue: any | any[]
    ) {
      let customFilterType = '';
      let columnQuery = (alias: string) => alias;
      let criteriaQuery: CustomFilterCriteria = '=';
      let valueQuery = ':' + dateProp;
      let values: (string | Date)[] = [];
      let paramQuery = (
        values: (string | Date)[]
      ): { [prop: string]: (string | Date) | (string | Date)[] } => ({
        [dateProp]: values[0],
      });

      if (dateValue instanceof Array) {
        valueQuery = `any(${valueQuery})`;
        values = dateValue;
      } else if (dateValue instanceof Object) {
        if ((dateValue as any).__type) {
          const customFilter = dateValue as CustomFilter;
          customFilterType = customFilter.__type;
          if (customFilterType == 'date') {
            columnQuery = (alias: string) => `${alias} ::date`;
            valueQuery = `${valueQuery} ::date`;
          } else if (customFilterType == 'datetime') {
            columnQuery = (alias: string) => `date_trunc('minute', ${alias} )`;
          }
          values = Array.isArray(customFilter.value)
            ? customFilter.value
            : [customFilter.value];

          switch (customFilter.criteria) {
            case 'null':
            case 'is null':
              criteriaQuery = 'is null';
              valueQuery = '';
              paramQuery = (values) => ({});
              break;
            case 'in':
              criteriaQuery = '=';
              valueQuery = `any(${valueQuery}[])`;
              paramQuery = (values) => ({
                [dateProp]: values,
              });
              break;
            case 'between':
              criteriaQuery = 'between';
              valueQuery = `:${dateProp}0 ${customFilterType == 'date' ? '::date' : ''
                } and :${dateProp}1 ${customFilterType == 'date' ? '::date' : ''
                }`;
              paramQuery = (values) => ({
                [`${dateProp}0`]: values[0],
                [`${dateProp}1`]: values[1],
              });
              break;
            case 'like':
            case 'ilike':
              columnQuery = (alias: string) => `${alias} ::text`;
              criteriaQuery = customFilter.criteria;
              valueQuery = `:${valueQuery}`;
              paramQuery = () => ({ [dateProp]: `%${customFilter.value}%` });
              break;
            case 'equal':
            case '=':
              criteriaQuery = '=';
              break;
            case 'less':
            case '<':
              criteriaQuery = '<';
              break;
            case 'lessOrEqual':
            case '<=':
              criteriaQuery = '<=';
              break;
            case 'more':
            case '>':
              criteriaQuery = '>';
              break;
            case 'moreOrEqual':
            case '>=':
              criteriaQuery = '>=';
              break;
          }
        }
        return whereObj;
      }

      for (let i = 0; i < values.length; i++) {
        const value =
          values[i] instanceof Date ? (values[i] as Date) : new Date(values[i]);
        if (customFilterType == 'date') value.setHours(0, 0, 0, 0);
        else if (customFilterType == 'datetime') value.setSeconds(0, 0);
        values[i] = value;
      }
      const params = paramQuery(values);
      whereObj[dateProp] = Raw((alias) => {
        const column = columnQuery(alias);
        const dateQuery = `${column} ${criteriaQuery} ${valueQuery}`;
        return dateQuery;
      }, params);
    }
    prepareWhereObj(whereObj: FindOptionsWhere<T>) {
      for (const [whereProp, whereValue] of Object.entries(whereObj)) {
        if (whereProp.endsWith('Date') || whereProp.endsWith('edAt')) {
          this.prepareWhereDate(whereObj, whereProp, whereValue);
        } else if (whereValue instanceof Array) {
          whereObj[whereProp] = ArrayContains(whereValue);
        } else if (whereValue instanceof Object) {
          if ((whereValue as any).__type) {
            const customFilter = whereValue as CustomFilter;
            if (['date', 'datetime'].includes(customFilter.__type)) {
              this.prepareWhereDate(whereObj, whereProp, whereValue);
            } else {
              const customValues = Array.isArray(customFilter.value)
                ? customFilter.value
                : [customFilter.value];

            }
            if (customFilter.not) {
              whereObj[whereProp] = Not(whereObj[whereProp]);
            }
          }
        }
      }
      return whereObj;
    }
    async prepareWhereParam(whereParam: string) {
      let whereJSON: FindOptionsWhere<T> | FindOptionsWhere<T>[] = null;
      if (whereParam) {
        whereJSON = JSON.parse(whereParam) || null;
      }
      let whereList: FindOptionsWhere<T>[];
      if (!whereJSON) {
        whereJSON = {};
      }
      if (Array.isArray(whereJSON)) {
        whereList = whereJSON;
      } else if (whereJSON) {
        whereList = [whereJSON];
      }
      whereList.forEach((whereObj) => {
        this.prepareWhereObj(whereObj);
      });
      return whereJSON;
    }
    async prepareUserWhere(
      whereJSON: FindOptionsWhere<T> | FindOptionsWhere<T>[],
      userColumnReplacer: (
        users: string[],
        where: FindOptionsWhere<T>,
        index?: number,
        array?: FindOptionsWhere<T>[]
      ) => void,
    ) {


      let whereList: FindOptionsWhere<T>[];
      if (!whereJSON) {
        whereJSON = {};
      }
      if (Array.isArray(whereJSON)) {
        whereList = whereJSON;
      } else if (whereJSON) {
        whereList = [whereJSON];
      }

      return whereJSON;
    }


    @ApiQuery({
      description: 'Skip',
      name: 'skip',
      required: false,
      type: Number,
    })
    @ApiQuery({
      description: 'Limit',
      name: 'limit',
      required: false,
      type: Number,
    })
    @ApiQuery({
      description: 'Keyword',
      name: 'keyword',
      required: false,
      type: String,
    })
    @ApiQuery({
      description: 'Where (JSON)',
      name: 'where',
      required: false,
      type: String,
    })
    @ApiQuery({
      description: 'Relations (JSON)',
      name: 'relations',
      required: false,
      type: String,
    })
    @ApiResponse({
      status: 200,
      description: 'Registros Encontrados',
      type: entity,
    })
    @ShowByFilter(canGetAll, Get('/'))
    async getAll(
      @Query('skip') skip: number,
      @Query('limit') limit: number,
      @Query('keyword') keyword: string,
      @Query('where') where: string,
      @Query('relations') relations: string
    ) {
      let resp: PaginationResponseDto<T> = null;
      try {
        const whereObject = await this.prepareWhereParam(where);
        const relationObject = relations ? JSON.parse(relations) : null;

        resp = await this._service.getAll(
          {
            keyword: keyword,
            limit: limit,
            skip: skip,
          },
          whereObject,
          relationObject,
          { id: 'DESC' } as FindOptionsOrder<T>
        );
      } catch (error) {
        console.error(this.constructor.name, 'getAll error', error);
        throw new InternalServerErrorException('Error obteniendo los datos');
      }

      return resp;
    }

    @ApiParam({
      name: 'id',
      description: 'Id del registro a buscar',
      required: true,
      type: Number,
    })
    @ApiQuery({
      description: 'Relations (JSON)',
      name: 'relations',
      required: false,
      type: String,
    })
    @ApiResponse({
      status: 200,
      description: 'Registro Encontrado',
      type: entity,
    })
    @ShowByFilter(canGet, Get('/:id'))
    async get(@Param('id') id: number, @Query('relations') relations: string) {
      let resp = null;

      try {
        const relationObject = relations ? JSON.parse(relations) : null;
        resp = await this._service.get(
          { id } as FindOptionsWhere<T>,
          relationObject
        );
      } catch (e) {
        throw new NotFoundException('Error Obteniendo el registro');
      }

      return resp;
    }

    @ApiBody({
      type: dto,
      description: 'Registro',
      required: true,
    })
    @ApiResponse({
      status: 201,
      description: 'Creación de Registro',
      type: entity,
    })
    @ShowByFilter(canCreate, Post('/'))
    async create(
      @Body() input: CREATE_DTO,
      whereExists: FindOptionsWhere<T> = null,
      relations?: FindOptionsRelations<T>
    ): Promise<T> {
      if (whereExists) {
        const existsRecord = await this._service._repository.findOne({
          where: whereExists,
        });
        if (existsRecord)
          throw new ConflictException('Este registro tiene un conflicto con otro existente');
      }

      return await this._service.createOne(input, relations);
    }

    @ApiBody({
      type: dto,
      description: 'Registro',
      required: true,
      isArray: true,
    })
    @ApiResponse({
      status: 201,
      description: 'Creación de Múltiples Registros',
    })
    @ShowByFilter(canCreateMany, Post('/many'))
    async create_many(@Body() input: CREATE_DTO[]) {
      return await this._service.createMany(...input);
    }

    @ApiResponse({
      status: 201,
      description: 'Edición de Registro',
      type: entity,
    })
    @ApiParam({
      name: 'id',
      description: 'Id del Registro a Actualizar',
      required: true,
      type: Number,
    })
    @ApiBody({
      type: dto,
      description: 'Registro',
      required: true,
    })
    @ShowByFilter(canEdit, Put('/:id'))
    async edit(
      @Param('id') id: number,
      @Body() input: CREATE_DTO,
      whereExists: FindOptionsWhere<T> = null
    ) {
      if (whereExists) {
        const anotherUser = await this._service._repository.findOne({
          where: whereExists,
        });
        if (anotherUser)
          throw new NotFoundException('Este usuario ya fue registrado');
      }

      input = { ...input, id };
      return await this._service.edit({ id } as FindOptionsWhere<T>, input);
    }

    @ApiParam({
      name: 'id',
      description: 'Id del Registro a Eliminar',
      required: true,
      type: Number,
    })
    @ApiResponse({
      status: 200,
      description: 'Borrar Registro',
      type: entity,
    })
    @ShowByFilter(canDelete, Delete('/:id'))
    async delete(@Param('id') id: number): Promise<T> {
      return await this._service.delete(id);
    }
  }

  return Controller;
}
