import {
  Controller,
  InternalServerErrorException,
  Query,
  Get,
  NotFoundException,
  Param,
  Logger,
} from '@nestjs/common';
import { ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  MetaDataTCService,
  MasterDataTC,
  PaginationResponseDto,
  TypeTaxReceipt,
  Ecf,
  MasterDataTCPagedPayloadDto,
  OnEventEnum,
} from '@ms-encf-mancof/business';
import {
  Between,
  Equal,
  FindOptionsOrder,
  FindOptionsRelations,
  FindOptionsWhere,
  ILike,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
} from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';

@ApiTags('master-data-tc')
@Controller('master-data-tc')
export class MasterDataTcController {
  private readonly logger = new Logger(MasterDataTcController.name);
  constructor(
    private readonly sv: MetaDataTCService,
    private readonly ee: EventEmitter2,
  ) {}

  @Get('/send-batch')
  @ApiQuery({ 
    name: 'lockKey', 
    type: String, 
    required: true, 
    example: 'MS_ENCF_SCHEDULE_WORKER:SEND_BATCH_FROM_MANCOF',
  })
  @ApiResponse({ type: Boolean, status: 200 })
  async sendBatch(@Query('lockKey') lockKey: string) {
    this.logger.log(`/sendBatch ${OnEventEnum.MASTER_DATA_TC}`, lockKey);
    try {
      this.ee.emit(OnEventEnum.MASTER_DATA_TC, { lockKey });
      return true;
    } catch (error) {
      this.logger.error(`${this.constructor.name} sendBatch error`, error);
      return false;
    }
  }

  @ApiResponse({
    status: 200,
    description: 'Registros Encontrados',
    type: PaginationResponseDto<MasterDataTC>,
  })
  @Get('/')
  async getPage(@Query() payload: MasterDataTCPagedPayloadDto) {
    let resp: PaginationResponseDto<MasterDataTC> = null;
    try {
      const {
        where,
        relations,
        limit,
        skip,
        startDate,
        endDate,
        document,
        clientName,
        encf: encfPayload,
      } = payload;
      const relationObject: FindOptionsRelations<MasterDataTC> = relations
        ? JSON.parse(relations)
        : {};
      if (!relationObject.ecf) relationObject.ecf = true;

      const whereObject: FindOptionsWhere<MasterDataTC> = where
        ? JSON.parse(where)
        : {};
      const encf = encfPayload || whereObject['encf'];
      if (whereObject['encf']) delete whereObject['encf'];

      if (document) whereObject.identification = Equal(document);
      if (clientName) whereObject.clientName = ILike(`%${clientName}%`);

      if (startDate || endDate || encf) {
        if (!whereObject.ecf) whereObject.ecf = {};
        const ecf = whereObject.ecf as FindOptionsWhere<Ecf>;
        if (encf) {
          const type = +encf.substring(1, 3);
          if (!ecf.typeTaxReceipt) ecf.typeTaxReceipt = {};
          const ttr = ecf.typeTaxReceipt as FindOptionsWhere<TypeTaxReceipt>;
          if (type) ttr.type = Equal(type);

          const seq = +encf.substring(3);
          if (seq) ecf.seq = Equal(seq);
        }

        if (startDate && endDate) {
          ecf.issuanceDate = Between(startDate as any, endDate as any);
        } else if (startDate) {
          ecf.issuanceDate = MoreThanOrEqual(startDate as any);
        } else if (endDate) {
          ecf.issuanceDate = LessThanOrEqual(endDate as any);
        }
      } else if (Object.keys(whereObject.ecf || []).length == 0) {
        whereObject.encfId = MoreThan(0);
      }
      resp = await this.sv.getPage(
        { limit, skip },
        whereObject,
        relationObject,
        { id: 'DESC' } as FindOptionsOrder<MasterDataTC>
      );
    } catch (error) {
      console.error(this.constructor.name, 'getPage error', error);
      throw new InternalServerErrorException('Error obteniendo los datos');
    }
    return resp;
  }

  @ApiParam({
    name: 'id',
    description: 'Id del registro a buscar',
    required: true,
    type: Number,
  })
  @ApiQuery({
    description: 'Relations (JSON)',
    name: 'relations',
    required: false,
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Registro Encontrado',
    type: MasterDataTC,
  })
  @Get('/:id')
  async get(@Param('id') id: number, @Query('relations') relations: string) {
    let resp = null;
    try {
      const relationObject = relations ? JSON.parse(relations) : null;
      resp = await this.sv.get(
        { id } as FindOptionsWhere<MasterDataTC>,
        relationObject
      );
    } catch (e) {
      throw new NotFoundException('Error Obteniendo el registro');
    }
    return resp;
  } 
}
