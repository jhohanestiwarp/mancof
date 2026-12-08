import { Catch, ArgumentsHost, BadRequestException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { IBusinessGateway, IEncryptor, ITokenManager } from '../../infra';

@Catch()
export class AllExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);
  private readonly tm: ITokenManager;
  private readonly encryptor: IEncryptor;

  /**
   *
   */
  constructor(agm: IBusinessGateway) {
    super();
    this.tm = agm.tokenManager;
    this.encryptor = agm.encryptor;
  }

  async catch(exception, host: ArgumentsHost) {

    exception = this.common(exception, host);
    await this[host.getType()](host, exception);
  }

  async rpc(host: ArgumentsHost, exception) {

    const context = host.switchToRpc();
    const data = context.getData()?.payload && this.encryptor.decrypt(context.getData().payload);
    const token = await this.tm.getToken();

    const response = {
      result: {
        data: this.encryptor.encrypt(exception),
        headers: data?.headers
      },
      token,
    }

    throw response;
  }

  async http(host: ArgumentsHost, exception) {
    super.catch(exception, host);
  }

  private common(exception: any, host: ArgumentsHost) {
    if (typeof exception == "string") {
      exception = new BadRequestException({message:exception});
    }

    delete exception.res;

    let msg = exception.response?.message || exception.cause?.message || exception?.message;
    let message = String.empty;

    if (Array.isArray(msg)) {
      msg.forEach(element => {
        message += element;
      });
    }
    else {
      message = msg;
    }

    message = message.replaceAccentedVowels();

    exception.message = message;
    exception.response = { message };

    this.logger.error(`ms-encf-mancof-ERROR: ${message}`, exception.stack, exception);

    return exception;
  }
}
