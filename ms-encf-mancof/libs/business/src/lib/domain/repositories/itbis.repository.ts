import { FindOptionsSelect, LessThanOrEqual, Repository } from 'typeorm';
import { Itbis } from '../entities';
import { DateTime } from 'luxon';

export const ItbisRepository = {
  target: Itbis,
  /**
   * Obtener el ITBIS vigente.\
   * Primer registro encontrado (ordenado descendente) donde effectiveDate <= today (formato ISO)
   * se establecerá como la fecha vigente.
  */
  async getEffectiveItbis(this: Repository<Itbis>, select: FindOptionsSelect<Itbis> = {
    id: true,
    value: true,
    processedBy: true,
    effectiveDate: true,
  }) {

    const result = await this.findOne({
      where: {
        effectiveDate: LessThanOrEqual(DateTime.local().toISODate())
      },
      select
    });

    Object.assign(result, {
      value: +result.value
    })
    return result;
  },
}

