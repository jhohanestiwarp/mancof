import { Column, Entity, Index, JoinColumn, OneToOne } from "typeorm";
import { BaseEntity } from "../../common";
import Ecf from "./ecf.entity";

@Entity()
export class MasterDataTC extends BaseEntity {

    @Index()
    @Column('integer', {nullable: true, comment: 'Id del ecf'})
    encfId: number;

    @Column("date", { comment: `Fecha de corte` })
    dueDate: Date;
    
    @Column("varchar", { length: 19, comment: `Número de cuenta` })
    accountNumber: string;

    @Column("varchar", { length: 19, comment: `Código del cliente` })
    clientCode: string;
   
    @Column("numeric", { precision: 13, scale: 8 , comment: `Tasa de cambio` })
    exchange: number;
   
    @Column("integer", { comment: `Tipo de transacción` })
    transactionType: number;

    @Column("integer", { comment: `Tipo de ingreso` })
    incomeType: number;

    @Column("varchar", { length: 200, comment: `Descripción` })
    description: string;

    @Column("numeric", { precision: 18, scale: 2 , comment: `Monto` })
    amount: number;

    @Column("varchar", { length: 19, comment: `Identificación` })
    identification: string;

    @Column("integer", { comment: `Tipo de identificación` })
    identificationType: number;

    @Column("varchar", { length: 200, comment: `Nombre del cliente` })
    clientName: string;

    @Index()
    @Column("varchar", { length: 20, default:'loading', comment: `Estado` })
    status: string;

    @JoinColumn({ name: 'encf_id', referencedColumnName: 'id' })
    @OneToOne(() => Ecf, { createForeignKeyConstraints: false, nullable: true })
    ecf!: Ecf;
}