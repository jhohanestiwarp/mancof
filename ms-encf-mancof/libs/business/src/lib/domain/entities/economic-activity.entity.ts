import { Column, Entity, Index } from "typeorm";
import { BaseEntity } from "../../common";

@Entity()
export class EconomicActivity extends BaseEntity{
    @Index("UIX_economic_activity_code")
    @Column({ type: "varchar", unique: true, length: 4, comment: "Código CIIU de la actividad economica"})
    code: string

    @Column({ type: "varchar", length: 150, comment: "Descripción de la actividad económica"})
    description: string
}