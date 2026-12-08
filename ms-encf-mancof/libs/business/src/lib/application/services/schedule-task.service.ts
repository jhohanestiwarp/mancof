import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ClsService } from 'nestjs-cls';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ScheduleTaskService {
  private readonly logger = new Logger(ScheduleTaskService.name);

  constructor(
    private readonly ee: EventEmitter2,
    private readonly cls: ClsService,
    private readonly config: ConfigService
  ) {
  }

  private async scope(body: () => Promise<void>) {
    await this.cls.run(async () => {
      await body?.call(this);
    });
  }

}
