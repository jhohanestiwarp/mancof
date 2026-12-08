import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EventManagerService } from './event-manager.service';
import { EmailResponse } from '../../infra';
import { EMIT_EVENT_NAMES } from '../../common';
import { EmailPayloadFactory, PayloadEmailFactoryContext } from '../factories';
import { OnEventEnum } from '../../domain';


/**
  * @desc Envios de correos mediante contactabilidad
*/
@Injectable()
export class EmailSenderService {
  constructor(
    private readonly evm: EventManagerService,
    private readonly emailFactoryContext: PayloadEmailFactoryContext,
  ) {
  }

  /**
  * @desc Envios de correos mediante contactabilidad
  */
  @OnEvent(OnEventEnum.EMAIL_SEND)
  async send(emailPayloadFactory: EmailPayloadFactory<any>): Promise<EmailResponse> {

    const payload = this.emailFactoryContext.build(emailPayloadFactory);

    const resp = await (
      this.evm
        .emit(EMIT_EVENT_NAMES.CONTACTABILITY_SEND_NOTIFICATION, payload)
        .catch(() => undefined)) as EmailResponse;

    return resp;
  }
}
