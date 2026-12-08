import {
  AppLoggerService,
  PadronService,
  ServicesModule,
} from './application/services';
import {
  EmailSenderService,
  MetaDataTCService,
  PayloadEmailFactoryContext,
  XmlEcfContextFactory,
} from './application';
import { Global, Module } from '@nestjs/common';
import { AuditSubscriber } from './infra';
import { AllExceptionFilter, DirUtils } from './common';
import { APP_FILTER } from '@nestjs/core';
import { AppInsightsLoggerService } from './application/services/app-insights-logger.service';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
  imports: [
    HttpModule,
    ServicesModule, 
  ],
  providers: [
    AppInsightsLoggerService,
    AppLoggerService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionFilter,
    },
    DirUtils,
    AuditSubscriber,
    PayloadEmailFactoryContext,
    XmlEcfContextFactory,
    EmailSenderService,
    PadronService,
    MetaDataTCService
  ],
  exports: [
    DirUtils,
    PayloadEmailFactoryContext,
    XmlEcfContextFactory,
    ServicesModule,
    EmailSenderService,
    PadronService,
    MetaDataTCService
  ],
})
export class DomainModule {}
