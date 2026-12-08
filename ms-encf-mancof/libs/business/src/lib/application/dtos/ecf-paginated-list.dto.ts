import { ApiResponseProperty } from "@nestjs/swagger";
import { EcfListDto } from "./ecf-list.dto";


export class EcfPaginatedListDto {
  /**
   * Lista de resumen de comprobantes
  */
  @ApiResponseProperty({ type: [EcfListDto] })
  readonly result: EcfListDto[];
  /**
   * Cantidad de records que trae la búsqueda de comprobantes
  */
  @ApiResponseProperty({ type: Number, example: 10 })
  readonly count: number;
  /**
   * Limite de cantidad de comprobantes qeu debe traer la búsqueda
  */
  @ApiResponseProperty({ type: Number, example: 10 })
  readonly limit: number;
  /**
   * No. de pagina que corresponde en la lista de comprobantes
  */
  @ApiResponseProperty({ type: Number, example: 1 })
  readonly page: number;

  constructor(
    count: number,
    limit: number,
    page: number,
    result: EcfListDto[]
  ) {
    this.count = count;
    this.limit = limit;
    this.page = page;
    this.result = result;
  }

  static new(count: number,
    limit: number,
    page: number,
    result: EcfListDto[]) {
    return new EcfPaginatedListDto(count, limit, page, result);
  }
}
