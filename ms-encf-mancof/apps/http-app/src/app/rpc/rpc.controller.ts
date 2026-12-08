import { CfService, OnEventEnum, RPC_EVENT_PATTERNS } from "@ms-encf-mancof/business";
import { ApapRpcInterceptor } from "@ms-encf-mancof/gateway";
import { Controller, UseInterceptors } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { EventPattern, MessagePattern, Payload } from "@nestjs/microservices";
import { ApiTags } from "@nestjs/swagger";

@UseInterceptors(ApapRpcInterceptor)
@ApiTags('rpc')
@Controller()
export class RpcController {

  constructor(
    private readonly ee: EventEmitter2,
    private readonly service: CfService
  ) { }

  // Enviar lotes a ms-encf
  @EventPattern(RPC_EVENT_PATTERNS.SEND_BATCH_FROM_MANCOF.pattern, RPC_EVENT_PATTERNS.SEND_BATCH_FROM_MANCOF.transport)
  async sendBatch(@Payload() { payload }) {

    this.ee.emit(OnEventEnum.MASTER_DATA_TC, payload);

    return true;
  }

  @MessagePattern(RPC_EVENT_PATTERNS.GET_NCF.pattern, RPC_EVENT_PATTERNS.GET_NCF.transport)
  async getNcf(@Payload() payload) {
    const result = await this.service.getNcf(payload.data || payload);
    return result;
  }
}
