import { Column, CreateDateColumn, Entity, ObjectLiteral, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { BatchData } from "./batch-data.entity";

@Entity()
export class Batch{

    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ select: false, comment: "Fecha en que el registro fue afectado" })
    createdAt: Date;

    @Column('jsonb', { nullable: true, comment: "Datos adicionales que proporcionan contexto y describen otros datos" })
    metadata?: ObjectLiteral;

    @Column({ length: 100, comment: "Identificacion del Lote" })
    name: string;

    // Estados: pending, processing, processed
    @Column({ length: 20, default: 'pending', comment: "Estado del lote" })
    status: string;

    @OneToMany(() => BatchData, (batchData) => batchData.batch, {
        cascade: ["insert", "soft-remove"],
        eager: false
    })
    batchData?: BatchData[];
}
