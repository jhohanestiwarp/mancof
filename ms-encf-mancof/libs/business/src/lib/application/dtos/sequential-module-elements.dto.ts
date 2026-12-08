import { ApiResponseProperty } from "@nestjs/swagger";
import { ItemBaseDto } from "../../common";
import { TypeTaxReceipt } from "../../domain";
import { SequentialDto } from "./sequential.dto";

/**
 * @desc Contenedor de los elementos necesarios para modulo en el frontend:
 *
 * Inventario de secuencia
 */
export class SequentialModuleElementsDto {
  /**
    * @desc Lista de tipo de comprobantes fiscales electrónicos
   */
  @ApiResponseProperty({ type: [ItemBaseDto] })
  typeTaxItems: ItemBaseDto[]

  /**
    * @desc Lista de sequencias a asignar a los comprobantes fiscales electrónicos
   */
  @ApiResponseProperty({ type: [SequentialDto] })
  sequentialList: SequentialDto[];

  /**
   * @desc Sirve para mapear los elementos que se almacenaran en typeTaxItems
   */
  static new(ttr: TypeTaxReceipt): ItemBaseDto {
    return new ItemBaseDto(ttr.id, ttr.name, { type: ttr.type });
  }
}
