export { validate } from 'class-validator';
import { DataSource, EntityManager } from 'typeorm';
import {
  INestApplication,
  ModuleMetadata,
  ValidationPipe,
} from '@nestjs/common';
import { ClsModule, ClsService } from 'nestjs-cls';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModuleMocker, MockFunctionMetadata } from 'jest-mock';

import { DirUtils, Ecf, Sequential, XmlEcfContextFactory } from '../libs/business/src';

import {
  EmailSenderServiceProviderFake,
  configDb,
  IBusinessApiRestfulGatewayProviderFake,
  AuditSubscriberFake,
  loadEcfRepositorySpyOn,
  loadSequentialRepositorySpyOn,
} from './mock';
import { ConfigModule } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import { EventEmitterModule } from "@nestjs/event-emitter";

const moduleMocker = new ModuleMocker(global);
jest.setTimeout(60000);


const configAll = async function (options: {

  beforeAllAction:
  (
    moduleRef: TestingModule,
    app?: INestApplication
  ) => Promise<void>;
  afterAllAction?: (options?: Record<string, any>) => Promise<void>;
  moduleMetadata?: Omit<ModuleMetadata, 'exports'>;
  /**
   * Realiza un app.init()
   * es responsabilidad del usuario cerrar la app
   *
   * ej: \
   * async afterAllAction() {
      app.close();
    }
   */
  initAppForE2E?: boolean;
}) {


  beforeAll(async () => {
    const { connection, backup } = await configDb();

    // restore it !
    backup.restore();

    const moduleMetadata: ModuleMetadata = {
      imports: [
        EventEmitterModule.forRoot(),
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
        ConfigModule.forRoot({
          isGlobal: true,
          cache: true,
        }),
        TypeOrmModule.forRoot({}),
      ],
      providers: [
        {
          provide: ClsService,
          useFactory() {
            return {
              set: jest.fn,
              get() {
                return {
                  permissions: [],
                  identity: {
                    username: 'johndoe',
                    email: 'johndoe@apap.test.do',
                    name: 'John Doe',
                  },
                } as unknown;
              },
            };
          },
        },
        DirUtils,
        AuditSubscriberFake,
        IBusinessApiRestfulGatewayProviderFake,
        EmailSenderServiceProviderFake,
        XmlEcfContextFactory,
      ],
      controllers: [],
    };

    if (options.moduleMetadata) {
      options.moduleMetadata.imports &&
        (moduleMetadata.imports = [
          ...moduleMetadata.imports!,
          ...options.moduleMetadata.imports,
        ]);
      options.moduleMetadata.providers &&
        (moduleMetadata.providers = [
          ...moduleMetadata.providers!,
          ...options.moduleMetadata.providers,
        ]);
      options.moduleMetadata.controllers &&
        (moduleMetadata.controllers = [
          ...moduleMetadata.controllers!,
          ...options.moduleMetadata.controllers,
        ]);
    }


    const moduleRef = await Test.createTestingModule(moduleMetadata)
      .useMocker((token) => {

        if (typeof token === 'function') {
          const mockMetadata = moduleMocker.getMetadata(
            token
          ) as MockFunctionMetadata<any, any>;
          const Mock = moduleMocker.generateFromMetadata(mockMetadata);
          return new Mock();
        }
      })
      .overrideProvider(DataSource)
      .useValue(connection)
      .compile();


    let app;
    if (options.initAppForE2E == true) {

      app = moduleRef.createNestApplication();

      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
        })
      );

      await app.init();
    }

    loadRepositoriesSpyOn(moduleRef);
    options.beforeAllAction != undefined &&
      (await options.beforeAllAction(moduleRef, app));

  });

  afterAll(async () => {
    options.afterAllAction != undefined &&
      (await options.afterAllAction());
  });
};
export const UTFactory = {
  configAll: configAll,
};


function loadRepositoriesSpyOn(moduleRef: TestingModule) {
  const manager = moduleRef.get(EntityManager);

  loadEcfRepositorySpyOn.call(manager.getRepository(Ecf));
  loadSequentialRepositorySpyOn.call(manager.getRepository(Sequential));
}
