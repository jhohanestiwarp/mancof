import { BeforeInsert, BeforeUpdate, Column, CreateDateColumn, Entity, Index, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';

/**
 * Sucursales 
 */
@Index(['code'], { unique: true })
@Entity({
  orderBy: {
    code: "ASC"
  }
})
export class Branch extends BaseEntity {
  
  /**
    * Código de sucursal
  */
  @Column({ length: 20, nullable: false, comment: "Código de sucursal" })
  code: string;
  
  /**
    * Código de t24
  */
  @Column({ length: 20, nullable: true, comment: "Código de t24" })
  codeT24: string;
  
  /**
    * Nombre real de la sucursal
  */
  @Column({ length: 100, nullable: false, comment: "Nombre de sucursal" })
  name: string;
  
  /**
    * Nombre personalizado
  */
  @Column({ length: 100, nullable: true, comment: "Nombre de sucursal personalizado" })
  tag: string;

}

export default Branch;
