import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base/entity.base';

@Index(["entityName", "recordId"], { unique: true })
@Entity()
export class EntityEmailNotification extends BaseEntity {
  @Column({ comment: "Nombre de la entidad relacionada a la tabla" })
  entityName: string;

  @Column({ comment: "Id de secuencia de la entidad" })
  recordId: number;

  @Column({ comment: "Nombre que se le dará a la notificación (podría ser el perfile configurado o cualqiera que se ajuste a las necesidades)" })
  name: string;

  @Index()
  @Column({ type: 'text', comment: "El estado puede variar dependiendo de las necesidades" })
  status: string;

  @Column({ type: 'jsonb', nullable: true, comment: 'La metadata es información complementaria' })
  meta?: any;
}

export default EntityEmailNotification;
