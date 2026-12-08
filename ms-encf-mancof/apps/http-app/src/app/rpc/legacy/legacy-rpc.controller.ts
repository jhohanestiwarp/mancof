import { MetaDataTCService, OnEventEnum, RPC_EVENT_PATTERNS } from "@ms-encf-mancof/business";
import { ApapLegacyInterceptor } from "@ms-encf-mancof/gateway";
import { Controller, UseInterceptors } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { EventPattern, Payload } from "@nestjs/microservices";

@UseInterceptors(ApapLegacyInterceptor)
@Controller('legacy-rpc')
export class LegacyRpcController {
  constructor(
    private readonly md: MetaDataTCService
  ) { }

  // Respuesta de los lotes
  @EventPattern(RPC_EVENT_PATTERNS.ENCF_MANCOF_MASTER_DATA_TC_RESPONSE.pattern,
    RPC_EVENT_PATTERNS.ENCF_MANCOF_MASTER_DATA_TC_RESPONSE.transport,
    RPC_EVENT_PATTERNS.ENCF_MANCOF_MASTER_DATA_TC_RESPONSE.extras,
  )
  async eventGenerarEncfMasterTC(@Payload() payload) {

    await this.md.processResponse(payload);
    return true;
  }
}
