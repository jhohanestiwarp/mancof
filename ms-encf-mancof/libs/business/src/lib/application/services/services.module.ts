import { Module } from '@nestjs/common';
import { EventLogEventHandler } from '../../domain/eventHandlers';
import { SequentialService } from './sequential.service';
import { ITBISService } from './itbis.service';
import { BranchService } from './branch.service';
import { EcfService } from './ecf.service';
import { ReportService } from './report.service';
import InjectableServicesProviders from './injectable-base-service';
import { ScheduleTaskService } from './schedule-task.service';
import { EnterpriseTypeService } from './enterprise-type.service';
import { ParameterService } from './parameter.service';
import { TestService } from './test.service';
import { EconomicActivityService } from './economic-activity.service';
import { SequentialCancellationService } from './sequential-cancellation.service';
import { CfService } from './cf.service';
import { RedisClientService, RedisProvider } from './redis-client.service';

const providers = [
  ...InjectableServicesProviders,
  CfService,
  EventLogEventHandler,
  ScheduleTaskService,
  SequentialService,
  SequentialCancellationService,
  ITBISService,
  BranchService,
  EcfService,
  ReportService,
  EnterpriseTypeService,
  ParameterService,
  TestService,
  EconomicActivityService,
  RedisProvider,
  RedisClientService,
];

@Module({
  providers: providers,
  exports: providers
})
export class ServicesModule {
}
