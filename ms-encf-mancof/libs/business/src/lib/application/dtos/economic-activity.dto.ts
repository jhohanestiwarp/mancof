import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { MainDto } from '../../common';

export class EconomicActivityDto extends MainDto {
  @ApiProperty({ 
    description: "Código de la actividad económica", 
    example: "A"
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1, { message: "El código debe tener minimo un carácter." })
  code: string;

  @ApiProperty({ 
    description: "Descripción de la actividad económica", 
    example: "Prestación de servicios informáticos"
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(4, { message: "La descripción debe ser de minimo 4 carácteres a 150 carácteres" })
  @MaxLength(150, { message: "La descripción debe ser de minimo 4 carácteres a 150 carácteres" })
  description: string;
}
