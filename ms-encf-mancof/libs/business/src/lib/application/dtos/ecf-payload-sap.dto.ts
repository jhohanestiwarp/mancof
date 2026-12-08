import { ApiProperty } from "@nestjs/swagger";
import { DATA_PROPERTY_MANDATORY, EcfSAPDto, EcfSAPHeaderDto, HEADER_PROPERTY_MANDATORY } from "@ms-encf-mancof/business";
import { IsNotEmpty, validate} from "class-validator";

export class EcfPayloadSAP {
  @ApiProperty({ type: () => EcfSAPHeaderDto})
  @IsNotEmpty({message: HEADER_PROPERTY_MANDATORY})
  headers: string;

  @ApiProperty({type: () => EcfSAPDto})
  @IsNotEmpty({message: DATA_PROPERTY_MANDATORY})
  data: string;

  /**
     * Valida los campos del DTO
     * @returns string[] lista de errores de la validacion
     */
  public async getDtoErrors(): Promise<string[]>{
      var ecfDtoValidation = await validate(this);

      var errorColeccion: string[] = []
      ecfDtoValidation.forEach(element => {
          var errorsDescriptions = Object.values(element.constraints);
          errorsDescriptions.forEach(item => {
              errorColeccion.push(item) 
          });
      });

      return errorColeccion;
  }
}