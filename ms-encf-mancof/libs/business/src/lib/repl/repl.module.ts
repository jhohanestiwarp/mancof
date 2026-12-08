import { DynamicModule, Module, ModuleMetadata } from "@nestjs/common";
import { ReplFeatureTestingService } from "./repl-feature-testing.service";

@Module({
  providers: [
    ReplFeatureTestingService,
  ]
})
export class ReplModule {
  static forRoot(metadata: ModuleMetadata): DynamicModule {
    return {
      module: ReplModule,
      ...metadata
    };
  }
}
