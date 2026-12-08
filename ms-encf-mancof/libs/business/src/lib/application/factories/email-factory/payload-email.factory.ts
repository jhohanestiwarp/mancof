import { DirUtils } from "@ms-encf-mancof/business";
import { ConfigService } from "@nestjs/config";
import { PayloadEmail } from "../../../infra/gateways/business/email/payload-email.type";
import { PayloadEvent } from "../../../infra/gateways/business/ibusiness.gateway";
import { renderTemplate } from "../../../common";
import { Injectable } from "@nestjs/common";


export abstract class EmailPayloadFactory<TEmailTemplateData> {

  constructor(
    readonly profile: string,
    readonly templateName: string,
    readonly data?: TEmailTemplateData,
    public destinataries: string[] = [],
  ) {

  }
}

@Injectable()
export class PayloadEmailFactoryContext {
  private readonly system: string;

  constructor(
    private readonly config: ConfigService,
    private readonly du: DirUtils
  ) {
    this.system = this.config.get("APP_NAME");
  }

  build(emailPayload: EmailPayloadFactory<unknown>) {
    const Body = {
      "@template": renderTemplate(this.du, emailPayload.templateName, emailPayload.data)
    };

    const System = this.system;
    const Destinataries = emailPayload.destinataries;
    const PerfilNotification = emailPayload.profile;

    const data: PayloadEmail = {
      System,
      Destinataries,
      PerfilNotification,
      Body
    };

    const payload: PayloadEvent = {
      data: {
        data
      }
    };

    return payload;
  }
}
