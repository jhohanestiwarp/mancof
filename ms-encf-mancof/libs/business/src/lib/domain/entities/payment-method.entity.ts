import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';

/**
 * Forma de Pago
 *
 * Indica el método en que se pagará la factura
 */
@Entity()
export class PaymentMethod extends BaseEntity {
  @Column({ length: 50, comment: "Nombre de la forma de Pago" })
  name!: string;

  @Index({ unique: true })
  @Column({ type: "integer", comment: "Codificación de la forma de pago establecida por la DGII" })
  code!: number;


  constructor(code: number, name: string) {
    super();

    this.code = code;
    this.name = name;
  }
}

export default PaymentMethod;
