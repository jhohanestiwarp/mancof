import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common';
import { EcfXmlRulesMandatoryType } from '../types';

///NOTE - PENDIENTE ANALISIS (POSIBLEMENTE BORRAR)
// @Entity()
export class EcfXmlRule extends BaseEntity {

  @Column('jsonb', { nullable: false, comment: "Obligatioriedad del tipo de ecf(31,32,33,34,41,43,44,45,46,47), estos pueden ser 0,1,2,3" })
  mandatory!: EcfXmlRulesMandatoryType;

  /**
   * json string con formato de regla del json-rules-engine
   * para mas informacion: https://github.com/CacheControl/json-rules-engine
   */
  @Column({ nullable: true, comment: "Json string con formato de regla del json-rules-engine" })
  validations?: string;

  /**
   * Nombre del tag a mapear el ecf
   */
  @Column({ comment: "Nombre del tag a mapear el ecf" })
  tagName: string;

  /**
 * Tags antecesores del tagName
 */
  @Column({ nullable: true, comment: "Tags antecesores del tagName" })
  parentTagNames?: string;
}

export default EcfXmlRule;
