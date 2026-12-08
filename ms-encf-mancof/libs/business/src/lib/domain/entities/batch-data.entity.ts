import { Column, Entity, Index, JoinColumn, ManyToOne, ObjectLiteral, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Batch } from "./batch.entity";

@Entity()
export class BatchData{

    @PrimaryGeneratedColumn()
    id: number;

    @Index()
    @Column('integer', {nullable: true, comment: "Registro de master_data_tc", unique: true})
    masterDataTcId: number;

    @Index()
    @Column('varchar', {length: 50, nullable: false, comment: "Codigo de transaccion"})
    numTxn: string;

    @Column('jsonb', { nullable: false, comment: "Ecf a procesar" })
    ecf: ObjectLiteral;

    @Column('jsonb', {nullable: true, comment: "Respuesta de la DGII"})
    response: ObjectLiteral;

    @UpdateDateColumn({ select: false, comment: "Fecha en que el registro fue afectado" })
    updatedAt: Date;

    // Estados: pending, processing, processed
    @Index()
    @Column({ length: 20, default: 'pending', comment: "Estado del registro" })
    status: string;

    @JoinColumn()
    @ManyToOne(() => Batch, (batch) => batch.batchData, { nullable: false })
    batch: Batch;
}