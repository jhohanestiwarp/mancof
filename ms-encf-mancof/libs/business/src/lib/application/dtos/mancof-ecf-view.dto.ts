import { IsDate, IsISO8601, IsNotEmpty, IsString } from "class-validator";

export class MancofEcfViewDTO {

  @IsString({
    message: 'identificacion es invalido'
  })
  @IsNotEmpty({
    message: 'identificacion es requerido'
  })
  readonly identificacion: string;

  @IsDate({
    message: 'fechaInicial es invalido'
  })
  @IsNotEmpty({
    message: 'fechaInicial es requerido'
  })
  readonly fechaInicial: string;

  @IsISO8601({}, {
    message: 'fechaFinal es invalido'
  })
  @IsNotEmpty({
    message: 'fechaFinal es requerido'
  })
  readonly fechaFinal: string;
}
