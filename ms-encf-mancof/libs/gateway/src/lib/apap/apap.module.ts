import { Module } from '@nestjs/common';
import { ApapGatewayProvider } from './apap.gateway';
import { EventManagerService, IBusinessApiRestfulGateway, IBusinessGateway } from '@ms-encf-mancof/business';
import { APP_GUARD } from '@nestjs/core';
import { ApapApiRestfulGatewayProviderFactory } from './apap-api-restful.gateway';
import { HttpModule } from '@nestjs/axios';
import { ApapAuthTokenGuard } from './guards';

@Module({
  imports: [
    HttpModule
  ],
  providers: [
    ApapGatewayProvider,
    {
      provide: APP_GUARD,
      useClass: ApapAuthTokenGuard,
    },
    EventManagerService,
    ApapApiRestfulGatewayProviderFactory,
  ],
  exports: [
    IBusinessGateway,
    IBusinessApiRestfulGateway,
    EventManagerService,
  ],
})
export class ApapModule { }
