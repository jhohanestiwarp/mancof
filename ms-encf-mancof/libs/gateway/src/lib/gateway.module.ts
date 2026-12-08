import { Global, Module } from '@nestjs/common';
import { ApapModule } from './apap/apap.module';

@Global()
@Module({
  imports: [ApapModule],
  providers: [],
  exports: [ApapModule],
})
export class GatewayModule { }
