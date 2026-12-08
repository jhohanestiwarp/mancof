import { IBaseEntity } from "./base-entity.interface";

export type WithoutBaseEntity<TEntity extends IBaseEntity | Partial<IBaseEntity>> = Omit<TEntity, keyof IBaseEntity>
