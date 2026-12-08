export interface IEntityBase {
  processedBy?: string;
  processedAt: Date;
}

export interface IEntityIdBase extends IEntityBase {
  id: number;
}

export interface IBaseEntity extends IEntityIdBase {
  deletedAt?: Date;
}
