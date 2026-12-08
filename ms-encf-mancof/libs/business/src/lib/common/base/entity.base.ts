import { Column, DeleteDateColumn,  PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { IBaseEntity, IEntityBase, IEntityIdBase } from "./base-entity.interface";


export abstract class EntityBase implements IEntityBase {
  @Column({ default: 'system', select: false, comment: "Usuario que afectó el registro", })
  processedBy: string;

  @UpdateDateColumn({ select: false, comment: "Fecha en que el registro fue afectado" })
  processedAt: Date;
}


export abstract class EntityIdBase extends EntityBase implements IEntityIdBase {
  @PrimaryGeneratedColumn()
  id: number;
}


export abstract class BaseEntity extends EntityIdBase implements IBaseEntity {
  @DeleteDateColumn({ select: false, comment: "Fecha de eliminación del registro" })
  deletedAt?: Date;
}
