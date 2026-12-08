import { Column, Entity, ObjectLiteral } from "typeorm";
import { BaseEntity } from "../../common";
import { ParameterMetadataType } from "../types";


/**
 * Permite parametrizar el ms-encf-mancof
 */
@Entity()
export class Parameter extends BaseEntity {

  /**
   * Nombre del parámetro a configurar en el sistema
   */
  @Column({
    length: 32, comment: "Nombre del parámetro", unique: true
  })
  name!: string;
  /**
   * Valor del parámetro
  */
  @Column({ comment: "Valor del parámetro" })
  value!: string;
  /**
   * Permite agrupar y categorizar elementos de información relacionados bajo una etiqueta común.
   * te permite conectar elementos similares y, al mismo tiempo, simplifica la búsqueda y el acceso a contenido relevante en función de la etiqueta asignada.
  */
  @Column({ select: false, length: 20, nullable: true, comment: "Permite agrupar y categorizar elementos de información relacionados bajo una etiqueta común." })
  tag?: string;
  /**
   * @desc Datos adicionales que proporcionan contexto y describen otros datos.
   *
   * Pueden incluir una variedad de detalles,
   * como tipo de los datos, descripción, el formato del archivo, tiempo de duración de un cron, y más.
   */
  @Column('jsonb', { nullable: true, comment: "Datos adicionales que proporcionan contexto y describen otros datos" })
  metadata?: ObjectLiteral & ParameterMetadataType
}
export default Parameter;
