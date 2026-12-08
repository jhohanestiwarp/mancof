import { ApiResponseProperty } from "@nestjs/swagger";
import { ItemBaseDto, NameValueDto } from "../../common";

/**
 * @desc Contenedor de los elementos necesarios para modulo en el frontend:
 *
 * Inventario de secuencia
 */
export class InvoiceManualModuleElementsDto {
  /**
    * @desc Lista de tipo de comprobantes fiscales electrónicos
   */
  @ApiResponseProperty({ type: [ItemBaseDto] })
  typeTaxItems: ItemBaseDto[]

  /**
  * @desc Lista de sucursales disponibles
 */
  @ApiResponseProperty({ type: [ItemBaseDto] })
  branches: ItemBaseDto[]

  /**
* @desc Lista de tipo de ingreso
*/
  @ApiResponseProperty({ type: [ItemBaseDto] })
  typesOfIncomes: ItemBaseDto[]

  /**
   * Parámetros
   */
  @ApiResponseProperty({ type: [NameValueDto] })
  params: NameValueDto[]
}
