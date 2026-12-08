import { EmailSenderService, EmailResponse, EmailPayloadFactory } from '../../../libs/business/src';
import { Provider } from "@nestjs/common";

export const EmailSenderServiceProviderFake = {
  provide: EmailSenderService,
  useFactory() {
    return {
      async send(emailPayloadFactory: EmailPayloadFactory<any>): Promise<EmailResponse> {
        return {} as EmailResponse
      }
    }
  },
} as Provider
