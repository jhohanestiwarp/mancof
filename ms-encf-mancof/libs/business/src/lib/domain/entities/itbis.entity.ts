import { Column, Entity } from "typeorm";
import { BaseEntity, FORMAT_DATES } from "../../common";

@Entity({
  orderBy: {
    effectiveDate: "DESC"
  }
})
export class Itbis extends BaseEntity {

  /**
   * Valor del ITBIS
   *
   * 0.01 -> 0.99
   */
  @Column({ type: "numeric", precision: 2, scale: 2, comment: "Valor del ITBIS" })
  value: number;

  /**
   * Fecha de vigencia proporcionada por la DGII
   */
  @Column({ unique: true, comment: `Fecha de vigencia proporcionada por la DGII (${FORMAT_DATES.ISO})` })
  effectiveDate: string;
}

export default Itbis;
