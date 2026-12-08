import { DeepPartial } from "typeorm";
import { IContractService, Service, Constructor, IBaseEntity, getServiceName } from "../../common";
import { IConsumeBaseService } from "./iconsume-base-service";
import { Type } from "@nestjs/common";

export function ExtendedService<T extends IBaseEntity, CREATE_DTO extends DeepPartial<T>>(entity: Constructor<T>): Type<IContractService<T, CREATE_DTO>> {
  return Service<T, CREATE_DTO>(entity) as Type<IContractService<T, CREATE_DTO>>
}

export function ConsumerService<T extends IBaseEntity, CREATE_DTO extends DeepPartial<T>>(entity: Constructor<T>): Type<IConsumeBaseService<T, CREATE_DTO>> {
  return Service<T, CREATE_DTO>(entity) as Type<IConsumeBaseService<T, CREATE_DTO>>
}

export function InjectBaseServiceProviderFactory<T extends IBaseEntity, CREATE_DTO extends DeepPartial<T>>(entity: Constructor<T>) {
  return {
    provide: getServiceName(entity),
    useClass: ConsumerService<T, CREATE_DTO>(entity)
  }
}
