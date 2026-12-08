import { Column, Entity } from "typeorm";
import { BaseEntity } from "../../common";
import { EconomicCategoryTypeEnum } from "../enum";

/**
 * Tipo de ingreso
 */
@Entity()
export class TypeOfIncome extends BaseEntity {
  @Column({ unique: true })
  name!: string;

  @Column({ unique: true })
  type!: string;

  /**
   * Identifica si el ítem corresponde a Bien o Servicio
   */
  @Column({ type: "enum", enum: EconomicCategoryTypeEnum, default: EconomicCategoryTypeEnum.Service, comment: "Identifica si el ítem corresponde a Bien o Servicio" })
  economicActivityType: EconomicCategoryTypeEnum = EconomicCategoryTypeEnum.Service
}

export default TypeOfIncome;
