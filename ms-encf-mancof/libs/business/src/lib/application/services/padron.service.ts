import { Injectable } from '@nestjs/common';
import { EMIT_EVENT_NAMES } from '../../common';
import { EventManagerService } from './';
import { PayloadEvent } from '../../infra';

export type PadronType = {
  apap_status: Record<string, any>;
  apap_det_nombre_completo?: string;
  apap_det_nombre?: string;
  apap_det_apellidos?: string;
  apap_det_fecha_nacimiento?: string;
  apap_det_identi?: string;
  apap_det_calle?: string;
  apap_det_casa?: string;
  apap_det_sexo?: string;
  apap_det_sector?: string | null;
  apap_det_municipio?: string | null;
  apap_det_telefono?: string;
  apap_det_query_consulta?: string;
  apap_det_estatus_civil?: string;
  apap_det_fecha_expiracion?: string;
}

/**
  * @desc Consulta del padron
*/
@Injectable()
export class PadronService {
  constructor(private readonly evm: EventManagerService) {
  }

  /**
  * @desc Envios de correos mediante contactabilidad
  */
  // Evento SERVICIOS_EXTERNOS_CONSULTA_PADRON_FISICO para obtener los datos del contribuyente por cedula
  async getPadron(cedula: string): Promise<PadronType | null> {

    const payload: PayloadEvent = {
      data: {
        data: {
          cedula
        }
      }
    };

    const { data: { personaFisicaResponse: resp } } = await this.evm.emit(EMIT_EVENT_NAMES.SERVICIOS_EXTERNOS_CONSULTA_PADRON_FISICO, payload) as { data: { personaFisicaResponse: PadronType } };

    return resp;
  }
}
