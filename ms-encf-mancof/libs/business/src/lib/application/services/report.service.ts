import { Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { Ecf, EcfRepository } from "../../domain";
import { EcfPaginatedPayloadDto, EcfViewPayloadPaginatedDto } from "../dtos";
import { EcfService } from "./ecf.service";

@Injectable()
export class ReportService {

  constructor(
    private readonly manager: EntityManager,
    private readonly ecfSrv: EcfService,
  ) {
  }

  async existTaxReceiptType(taxReceiptType: string, period: string): Promise<{ print: boolean }> {

    const repo = this.manager.getRepository(Ecf).extend(EcfRepository);
    const resp = {
      print: false
    };

    resp.print = await repo.existTaxReceiptType(taxReceiptType, period);

    return resp;
  }

  async getEcfPaginated(
    input: EcfViewPayloadPaginatedDto
  ) {

    const docNum = input.eseq || input.rnc;

    const payload = {
      limit: input.limit,
      page: input.skip,
      from: input.startDate,
      to: input.endDate,
      name: input.name,
      docNum
    } as EcfPaginatedPayloadDto;

    const result = await this.ecfSrv.getViewPaged(payload);

    return result;
  }
}
