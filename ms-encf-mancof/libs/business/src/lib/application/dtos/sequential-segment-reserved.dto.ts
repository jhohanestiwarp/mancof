import { ApiResponseProperty } from '@nestjs/swagger';

export class SequentialSegmentReservedDto {
  @ApiResponseProperty({ type: String, example: 'OK' })
  readonly estado: string;

  @ApiResponseProperty({ type: Number, example: 10 })
  readonly numeroInicial: number;

  @ApiResponseProperty({ type: Number, example: 60 })
  readonly numeroFinal: number;

  @ApiResponseProperty({ type: [String] })
  readonly errores: String[];

  constructor(
    estado: string,
    numeroInicial: number,
    numeroFinal: number,
    errores: String[]
  ) {
    this.estado = estado;
    this.numeroInicial = numeroInicial;
    this.numeroFinal = numeroFinal;
    this.errores = errores;
  }

  static new(
    estado: string,
    numeroInicial: number,
    numeroFinal: number,
    errores: String[]
  ) {
    return new SequentialSegmentReservedDto(
      estado,
      numeroInicial,
      numeroFinal,
      errores
    );
  }
}
