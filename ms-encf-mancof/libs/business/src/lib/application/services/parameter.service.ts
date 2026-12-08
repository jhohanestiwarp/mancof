import { BadRequestException, Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { Parameter, ParameterRepository } from "../../domain";
import { CONSTANT_PARAMETER, NameValueDto } from "../../common";
import { ParamSequentialThresholdInputDto } from "../dtos";

@Injectable()
export class ParameterService {
  private readonly repo: Repository<Parameter> & typeof ParameterRepository
  constructor(
    private readonly manager: EntityManager,
  ) {
    this.repo = this.manager.getRepository(Parameter).extend(ParameterRepository);
  }


  /**
   * Buscar el parámetro que representa al Umbral mínimo de las secuencias
  */
  async getSeqThreshold() {

    const param = await this.repo.getSequentialThreshold();

    const result = [NameValueDto.new(+param.value, CONSTANT_PARAMETER.SEQUENTIAL_THRESHOLD, param.metadata)];
    return result;
  }

  /**
   * Guarda en la base datos el parámetro que representa al Umbral mínimo de las secuencias
  */
  async updateSeqThreshold(input: ParamSequentialThresholdInputDto) {

    const param = await this.repo.getSequentialThreshold();

    if (+input.value < (+param.metadata.min / 100)
      || +input.value > (+param.metadata.max / 100)) {

      throw new BadRequestException(`El valor está fuera de limite. Rango permitido: ${param.metadata.min}-${param.metadata.max}%`);
    }

    param.value = `${input.value}`;
    await this.repo.save(param);
  }
}
