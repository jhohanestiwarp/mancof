import { ECF_TYPE_NOT_VALID } from "@ms-encf-mancof/business";
import {ApiResponseProperty } from "@nestjs/swagger";

export class EcfResponseSAP {
    @ApiResponseProperty({ example: 'E310000000001' })
    encf: string;
  
    @ApiResponseProperty({ example: '0000001' })
    numTXN: string;

    @ApiResponseProperty({ example: 'OK | RE | ERROR' })
    estado: string;

    @ApiResponseProperty({ example: [ECF_TYPE_NOT_VALID] })
    errorColeccion: string[];

    constructor(
        encf: string,
        numTXN: string,
        estado: string,
        errorColeccion: string[],
    ){
        this.encf = encf;
        this.numTXN = numTXN;
        this.estado = estado;
        this.errorColeccion = errorColeccion;
    }
  }