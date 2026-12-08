import { Column, Entity } from "typeorm";
import { BaseEntity } from "../../common";

@Entity({
    orderBy:{
        id: "ASC"
    }
})
export class EnterpriseType extends BaseEntity{
    @Column({ nullable: false, type: "varchar", length: 250, comment: "Descripción de el tipo de empresa" })
    description: string
};