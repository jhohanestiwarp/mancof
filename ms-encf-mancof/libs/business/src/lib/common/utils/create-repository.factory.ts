import { getDataSourceToken, getRepositoryToken } from "@nestjs/typeorm";
import { ClsService } from "nestjs-cls";
import { DataSource } from "typeorm";
import { BaseEntity, TypedClsStore } from "../base";
import { Constructor } from "./constructor.factory";

export const createRepositoryProviderFactory = <T extends BaseEntity, CustomRepository>(entityClass: Constructor<T>, customRepository: Constructor<CustomRepository>) => {
  return {
    provide: getRepositoryToken(entityClass),
    inject: [getDataSourceToken(), ClsService<TypedClsStore>],
    useFactory(datasource: DataSource) {
      let repo = new customRepository(datasource.manager);
      return repo;
    },
  }
}
