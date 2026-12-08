import { Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { Itbis, ItbisRepository, ITBISStatusEnum } from "../../domain";
import { ITBISInputDto, ITBISLogResultDto } from "../dtos";
import { CONSTANT_ERRORS } from "../../common";
import { BadRequestException } from "@nestjs/common";
import { validate } from "class-validator";

/**
 * Servicio dedicado al itbis
 */
@Injectable()
export class ITBISService {
  repo: Repository<Itbis> & typeof ItbisRepository;

  constructor(
    private readonly manager: EntityManager,
  ) {
    this.repo = this.manager.getRepository(Itbis).extend(ItbisRepository);
  }

  /**
   * Se obtiene el valor de parámetro que representa el itbis
   */
  async get() {

    const { effectiveDate, value, id } = await this.repo.getEffectiveItbis({ id: true, value: true, effectiveDate: true });

    return { effectiveDate, value, id };
  }

  /**
   * Se obtiene el valor de parámetro que representa el itbis
   */
  async getAll() {

    const { id, effectiveDate } = await this.repo.getEffectiveItbis({ id: true, effectiveDate: true });

    const taxes = await this.repo.find({
      select: {
        id: true,
        value: true,
        processedBy: true,
        effectiveDate: true,
      }
    });

    const result = taxes.map(t => {
      /**
       * - id es igual al id del itbis vigente se establecerá el estado vigente
       * - effectiveDate es mayor que effectiveDate del itbis vigente se establecerá el estado pendiente
       * - por el contrario sera derogado
       */
      let status = (t.id == id && ITBISStatusEnum.InEffect) || (t.effectiveDate > effectiveDate && ITBISStatusEnum.OnHold) || ITBISStatusEnum.Repealed;

      return ITBISLogResultDto.new(t.id, t.value, t.effectiveDate, t.processedBy, status);
    })

    return result;
  }

  /**
   * Agrega una nueva entrada
   */
  async save(input: ITBISInputDto) {

    const errors = await validate(input);
    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }

    const toCheck = input.id && await this.repo.findOneBy({
      id: input.id
    });

    /**
     * Evalúa la fecha sea menor a la fecha del itbis vigente
     * de ser así y no se encuentra registro entonces se lanzará una excepción
     */
    const { effectiveDate } = await this.repo.getEffectiveItbis();
    if (input.effectiveDate <= effectiveDate && toCheck == undefined) {

      throw new BadRequestException(CONSTANT_ERRORS.DB_ITBIS_INVALID_DATE);
    }

    /**
     * Valor comprendido entre 1-100 entonces lo divide para llevarlo a decimal
     */
    if (+input.value > 0.99)
      input.value = +(+input.value / 100).toFixed(2);

    /**
     * actualiza el valor cuando sea editar
     */
    const toSave = this.repo.create({ ...(toCheck ?? {}), ...(toCheck?.id > 0 ? { value: input.value } : input) });

    try {
      await this.repo.save(toSave);
    } catch ({ code, detail }) {
      throw new BadRequestException({
        code, detail, message: CONSTANT_ERRORS.DB_23505_ERROR.message
          .replace("@message", `el ITBIS correspondiente a la fecha ${input.effectiveDate}`)
      });
    }
  }
}
