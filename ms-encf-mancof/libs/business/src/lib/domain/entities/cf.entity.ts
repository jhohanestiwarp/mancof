import { Column, Entity, Index } from 'typeorm';
import { EntityIdBase } from '../../common';

/**
 * Comprobantes fiscales tradicionales
 */
@Index(['identificacion', 'fechaDocumento'])
@Entity({
  orderBy: {
    fechaDocumento: 'DESC',
  },
})
export class CF extends EntityIdBase {
  /**
   * Identificador Único Del Documento Ncf
  */
  @Column({ nullable: true })
  idNCF: string;

  /**
   * Tipo De Identificación Utilizado Para El Documento
   */
  @Column({ nullable: true })
  tipoIdentificacion: string;

  /**
   * Número De Identificación De La Entidad Asociada Al Documento
   */
  @Column({ nullable: true })
  @Index()
  identificacion: string;

  /**
   * Nombre De La Entidad Asociada Al Documento
   */
  @Column({ nullable: true })
  nombre: string;

  /**
   * Dirección De La Entidad Asociada Al Documento
   */
  @Column({ nullable: true })
  direccion?: string;

  /**
   * Fecha En Que Se Emitió El Documento
   */
  @Index()
  @Column({ type: 'date' })
  fechaDocumento: Date | string;

  /**
   * Fecha De Vencimiento Del Documento
   */
  @Column({ type: 'date' })
  fechaVencimiento: Date;

  /**
   * Descripción del tipo de documento
   */
  @Column({ nullable: true })
  descripcionTipoComprobante: string;

  /**
   * Concepto del documento
   */
  @Column({ nullable: true })
  concepto?: string;

  /**
   * Nota o comentario adicional relacionado con el documento
   */
  @Column({ nullable: true })
  nota?: string;

  /**
   * Monto Del Impuesto (Itbis) Para El Documento
   */
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  itbis: number;

  /**
   * Documento Ncf Padre, Si Existe
   */
  @Column({ nullable: true })
  ncfPadre?: string;

  /**
   * Número Único Asignado Al Documento
   */
  @Column({ nullable: true })
  numeroComprobante: string;

  /**
   * Monto Total Del Documento
   */
  @Column({ type: 'decimal', precision: 14, scale: 4, nullable: true })
  importeComprobante: number;

  /**
   * Periodo Al Que Pertenece El Documento
   */
  @Column({ nullable: true }) periodo: string;
}

export default CF;
