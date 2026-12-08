import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmConfig, DataSourceProviders, DomainModule, REDIS_ENV } from '@ms-encf-mancof/business';

import { ClsModule } from 'nestjs-cls';
import { v4 as uuid } from 'uuid';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { ApapGatewayEnvironmentConfig, GatewayModule } from '@ms-encf-mancof/gateway';
import { ScheduleModule } from '@nestjs/schedule';
import { AppModuleMetaData } from './app-module-meta-data';


@Module({
  imports: [
    ...DataSourceProviders,
    GatewayModule,
    DomainModule,
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [
        REDIS_ENV,
        TypeOrmConfig,
        ApapGatewayEnvironmentConfig
      ]
    }),
    ClsModule.forRoot({
      global: true,
      middleware: {
        // automatically mount the
        // ClsMiddleware for all routes
        mount: true,
        // and use the setup method to
        // provide default store values.
        generateId: true,
        idGenerator: (req: Request) => req.headers['X-Request-Id'] ?? uuid()
      }
    }),
    TerminusModule.forRoot({
      errorLogStyle: 'pretty',
    }),
    HttpModule,
    EventEmitterModule.forRoot(),
  ],
  controllers: [...AppModuleMetaData.controllers],
})
export class AppModule { }
