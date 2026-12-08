import { Repository } from 'typeorm';

import { CONSTANT_PARAMETER } from '../../common';
import { Parameter, } from '../entities';


/**
 * Personalización/extension de Repository<Sequential>
 */
export const ParameterRepository = {
  target: Parameter,
  /**
   * Buscar parámetro por nombre
   */
  async getByName(this: Repository<Parameter>, name: string) {

    const result = this.findOneBy({
      name
    });

    return result;
  },
  /**
   * Buscar el parámetro que representa al Umbral mínimo de las secuencias
   */
  async getSequentialThreshold(this: Repository<Parameter>) {

    const result = this.findOneBy({
      name: CONSTANT_PARAMETER.SEQUENTIAL_THRESHOLD
    });

    return result;
  },
};
