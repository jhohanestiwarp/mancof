import {
  Controller,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EventPattern, Payload } from '@nestjs/microservices';
import {
  RpcContext,
  RPC_EVENT_PATTERNS,
  CfService,
} from '@ms-encf-mancof/business';

@ApiTags('CF')
@Controller('cf')
export class CFController {
  constructor(private readonly service: CfService) { }

}
