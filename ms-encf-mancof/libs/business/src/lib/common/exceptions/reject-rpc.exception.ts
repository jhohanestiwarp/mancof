import { RpcException } from '@nestjs/microservices';

/**
 * El ${itemId} elemento no fue encontrado
 */
export class RejectRpcException extends RpcException {

  constructor(error: string | Error) {
    super(error);
  }

  public readonly code = 'rejected';
}