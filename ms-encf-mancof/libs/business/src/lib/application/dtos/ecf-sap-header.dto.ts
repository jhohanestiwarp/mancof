import { CODE_USER_EMPTY, CODE_USER_IS_NOT_VALID } from "@ms-encf-mancof/business";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, validate } from "class-validator";

export class EcfSAPHeaderDto {
    @ApiProperty()
    @IsNotEmpty({ message: CODE_USER_EMPTY })
    @IsString({ message: CODE_USER_IS_NOT_VALID })
    codeUser: string;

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