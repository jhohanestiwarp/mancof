import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { setInitialGlobalPipes, setInitialSwagger } from './init';
import { AppLoggerService, RPC_EVENT_PATTERNS } from '@ms-encf-mancof/business';
import { ApapCustomRMQServer } from '@ms-encf-mancof/gateway';
import { httpRequestsLoggerMiddleware } from '@apap/logger';
import compression from 'compression';
import { All, Controller, INestApplication, Module, Req, Res } from '@nestjs/common';
import { MicroserviceOptions, RmqOptions, Transport } from '@nestjs/microservices';
import { Request, Response } from 'express';

async function runMsEncfMancofApp() {
  const app = await NestFactory.create(AppModule, {
    // bufferLogs: true,
  });

  const logger = app.get(AppLoggerService);

  app.useLogger(logger);
  app.use(httpRequestsLoggerMiddleware);

  app.use(compression({ filter: shouldCompress }));

  function shouldCompress(req, res) {
    const contentType = res.getHeader('Content-Type') || "";

    const compressible = contentType.includes('text/event-stream') == false;
    if (compressible == false)
      return compressible;

    // fallback to standard filter function
    return compression.filter(req, res)
  }

  const configService = app.get(ConfigService);

  const port = configService.get('PORT');

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS,CONNECT',
    credentials: true,
  });

  setInitialGlobalPipes(app);

  setInitialSwagger(app, globalPrefix);

  connectRabbitMqMicroservice(app);

  await app.startAllMicroservices();
  await app.listen(port);

  console.log(
    `🚀 ${configService.get('APP_NAME')}@${configService.get('APP_VERSION')} is running on: http://localhost:${port}/${globalPrefix}`
  );
}

function connectRabbitMqMicroservice(app: INestApplication) {

  const configService = app.get(ConfigService);
  const mqAppName = [configService.get("MQ_APPLICATION_NAME")];
  const urls = [configService.get("EVENT_MNG_URL")];

  app.connectMicroservice({
    strategy: new ApapCustomRMQServer({
      urls,
      noAck: false,
      queueOptions: {
        durable: false
      }
    }, app)
  }, {
    inheritAppConfig: true
  });

  connectToRMQMicroservice(app, `${mqAppName}::WORKER`, { pattern: [RPC_EVENT_PATTERNS.SEND_BATCH_FROM_MANCOF] });
  connectToRMQMicroservice(app, `${mqAppName}::MANCOF`, {
    pattern: [RPC_EVENT_PATTERNS.GET_NCF], queueOptions: {
      // arguments: {
      //   'x-message-ttl': 3600000
      // }
    }
  });
}

function connectToRMQMicroservice(app: INestApplication, queue, options) {
  const configService = app.get(ConfigService);
  const urls = [configService.get("EVENT_MNG_URL")];

  app.connectMicroservice<MicroserviceOptions>({
    options: {
      urls,
      queue,
      noAck: false,
      ...(options || {}),
      queueOptions: {
        durable: true,
        ...(options?.queueOptions || {})
      },
    } as RmqOptions["options"],
    transport: Transport.RMQ,
  } as RmqOptions, {
    inheritAppConfig: true
  });
}

async function runMaintenanceApp() {
  const { APP_NAME, APP_VERSION, PORT } = process.env;

  @Controller()
  class MaintenanceController {
    @All('*')
    getMessage(@Req() req: Request, @Res() res: Response): string {
      let responseMessage = `El microservicio ${APP_NAME} está en modo de mantenimiento. `;
      responseMessage += `\n`;
      responseMessage += `\n - Timestamp: ${new Date().toISOString()}`;
      responseMessage += `\n - Version: ${APP_VERSION}`;
      responseMessage += `\n - Request: ${req.method} ${req.originalUrl}`;
      res.status(503); // Service Unavailable
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Retry-After', '3600'); // Retry after 1 hour 
      res.end(responseMessage);
      console.log(responseMessage);
      return responseMessage;
    }
  }
  @Module({ controllers: [MaintenanceController] })
  class MaintenanceModule { }

  const app = await NestFactory.create(MaintenanceModule);
  await app.listen(PORT, () => {
    console.log(`🚧 Maintenance mode enabled (MAINTENANCE_MODE=${MAINTENANCE_MODE})`);
    console.log(`🚀 ${APP_NAME}@${APP_VERSION} is running on: http://localhost:${PORT}`);
  });
}

const MAINTENANCE_MODE = process.env['MAINTENANCE_MODE'];
if (MAINTENANCE_MODE && MAINTENANCE_MODE != 'false') {
  runMaintenanceApp();
} else {
  runMsEncfMancofApp();
}
