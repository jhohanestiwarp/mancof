import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity, FORMAT_DATES } from "../../common";
import { EnterpriseType } from "./enterprise-type.entity";
import { EconomicActivity } from "./economic-activity.entity";

@Entity({
  orderBy: {
    id: "ASC"
  }
})
export class TaxPayer extends BaseEntity {

  @Index()
  @Column({ unique: true, comment: `RNC` })
  documentNumber: string;

  @Column({ comment: `Razón Social` })
  legalName: string;

  @Column({ comment: `Nombre Comercial` })
  commercialName: string;

  @Column({ nullable: true, comment: `Tipo de Empresa` })
  enterpriseTypeId?: number;

  @Column({ default: true, comment: `Esta activo (Estado)?` })
  isActive: boolean;

  @Column({ default: false, comment: `Es de un Regimen Especial` })
  isSpecialRegime: boolean;

  @Column({ nullable: true, comment: `Actividad Economica` })
  economicActivityId?: number;

  @Column({ comment: `Telefono` })
  phone: string;

  @Column({ comment: `Ciudad` })
  city: string;

  @Column({ comment: `Sector o Distrito` })
  district: string;

  @Column({ comment: `Zona Postal` })
  postZone: string;

  @Column({ comment: `Urbanizacion` })
  urbanization: string;

  @Column({ comment: `Numero` })
  number: string;

  @Column({ comment: `Apartamento` })
  apartment: string;

  @Column({ type: "date", comment: `Fecha de Constitución (${FORMAT_DATES.ISO})` })
  constitutionDate: Date;

  @Column({ comment: `Dirección` })
  address: string;

  @JoinColumn({ name: "enterprise_type_id" })
  @ManyToOne(() => EnterpriseType)
  enterpriseType?: EnterpriseType;

  @JoinColumn({ name: "economic_activity_id" })
  @ManyToOne(() => EconomicActivity)
  economicActivity?: EconomicActivity;
}

export default TaxPayer;
