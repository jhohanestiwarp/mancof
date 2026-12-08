import { NotFoundException } from '@nestjs/common';


/**
 * El ${itemId} elemento no fue encontrado
 */
export class ElementNotFoundException extends NotFoundException {
  /** @constructor Acepta un paramtro de tipo texto o entero
   * @param itemId Tipo number | string
  */
  constructor(itemId: number | string) {

    super(`El ${itemId} elemento no fue encontrado`);
  }
}
