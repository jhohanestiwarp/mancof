import { Column, Entity, JoinColumn, ManyToOne, ObjectLiteral } from "typeorm";
import { BaseEntity } from "../../common";
import { ParameterMetadataType } from "../types";
import Ecf from "./ecf.entity";


/**
 * Permite parametrizar el ms-encf-mancof
 */
@Entity()
export class EcfTracer extends BaseEntity {

  /**
   * Código Seguridad
   */
  @Column({
    comment: "Código Seguridad", unique: true
  })
  secureCodeECF!: string;

  /**
   * Fecha en que ha sido firmado el xml
  */
  @Column({ comment: "Fecha en que ha sido firmado el xml" })
  signatureDate!: string;

  /**
   * TrackId es un código que permite consultar el estado del ecf en la plataforma de la DGII
   *
   * Una vez enviado el ecf a la DGII, si este responde satisfactoriamente\
   * devolverá una serie alfanumérica que el receptor pueda consultar el ecf en la plataforma de la entidad tributaria.
  */
  @Column({ nullable: true, comment: "TrackId es un código que permite consultar el estado del ecf en la plataforma de la DGII" })
  trackId?: string;

  /**
   * xml que ha sido enviado
  */
  @Column({ nullable: true, comment: "Xml que ha sido enviado" })
  xml!: string;

  /**
   * Otras informaciones a guardar (información de errores por ejemplo)
   */
  @Column(
    {
      type: 'jsonb',
      nullable: true,
      comment: "Otras informaciones a guardar (información de errores por ejemplo)",
    }
  )
  meta?: any;
}
export default EcfTracer;
