import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';
import { EventLogDataValue } from '../valueObjects/EventLogDataValue';

@Index(["entityName", "recordId"], { unique: true })
@Entity()
export class EventLog extends BaseEntity {
  @Column({ comment: "Nombre de la entidad relacionada a la tabla" })
  entityName: string;

  @Column({ comment: "Id de secuencia de la entidad" })
  recordId: number;

  @Index()
  @Column({ type: 'text', array: true, comment: "Lista de correlations (agrupa las operaciones de un unit of work) en los que ha participado este registro" })
  correlationIds: string[];

  @Column({ type: 'jsonb', nullable: true, comment: 'Detalle del Evento (entidad: valores que contenia antes de ser actualizado, correlationId, operation, username: nombre del usuario que efectuó la operación )' })
  data?: EventLogDataValue[];
}

export default EventLog;
