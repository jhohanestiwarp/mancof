import { RpcException } from '@nestjs/microservices';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { MancofEcfViewDTO } from '../dtos';
import { Between, EntityManager } from 'typeorm';
import { CF } from '../../domain';

@Injectable()
export class CfService {
  private readonly logger = new Logger(CfService.name);

  constructor(
    private readonly manager: EntityManager,
  ) { }

  public async getNcf(
    inputDto: MancofEcfViewDTO,
    option?: {
      isHttp: boolean;
    }
  ) {
    const isHttp = (option || {}).isHttp || false;

    try {
      let repo = this.manager.getRepository(CF);

      this.logger.debug(`consultando comprobantes fiscales tradicionales:${JSON.stringify(inputDto)}`);

      const ncfs = await repo.find({ where: { identificacion: inputDto.identificacion, fechaDocumento: Between(inputDto.fechaInicial, inputDto.fechaFinal) } });

      this.logger.debug(`total comprobantes fiscales tradicionales:${ncfs.length}`);

      return { ncfs };

    } catch (err) {

      if (isHttp == false) throw new RpcException(err);
      throw new BadRequestException(err);
    }
  }
}
