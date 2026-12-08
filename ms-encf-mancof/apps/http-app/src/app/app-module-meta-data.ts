import { ModuleMetadata } from "@nestjs/common";
import { AuthController } from "./auth/auth.controller";
import { HealthController } from "./health/health.controller";
import { MasterDataTcController } from "./master-data-tc/master-data-tc.controller";
import { CFController } from "./cf/cf.controller";
import * as RpcControllers from "./rpc";

// Crea una lista de controladores a partir de RpcControllers
const controllers: any[] = Object.values(RpcControllers);

export const AppModuleMetaData: ModuleMetadata = {
  controllers: [
    AuthController,
    HealthController,
    MasterDataTcController,
    CFController,
    ...controllers
  ]
}
