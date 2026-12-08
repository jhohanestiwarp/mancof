import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';

/**
 *  Definicion de los tipos de comprobantes
 */
@Entity()
export class TypeTaxReceipt extends BaseEntity {
  @Column({ length: 50, comment: "Nombre de los tipos de comprobantes fiscales electrónicos" })
  name!: string;

  @Index({ unique: true })
  @Column({ type: "numeric", precision: 2, comment: "Codificacion de los tipo de e-CF" })
  type!: number;

  constructor(type: number, name: string) {
    super();

    this.type = type;
    this.name = name;
  }
}

export default TypeTaxReceipt;
