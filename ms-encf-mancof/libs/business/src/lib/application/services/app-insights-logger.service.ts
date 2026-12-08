import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as AppInsights from 'applicationinsights'
import * as os from "os";

@Injectable()
export class AppInsightsLoggerService {
  private hostname: string;
  private appName: string;

  private readonly _severity = {
    error: AppInsights.KnownSeverityLevel.Error,
    warn: AppInsights.KnownSeverityLevel.Warning,
    info: AppInsights.KnownSeverityLevel.Information,
    debug: AppInsights.KnownSeverityLevel.Verbose,
    trace: AppInsights.KnownSeverityLevel.Verbose
  };

  constructor(
    private readonly config: ConfigService
  ) {
    this._config();
  }

  private _config() {
    this.appName = this.config.get("APP_NAME");
    this.hostname = os.hostname();
    const connectionString = this.config.get<string>("APPLICATIONINSIGHTS_CONNECTION_STRING");
    const setup = connectionString
      ? AppInsights.setup(connectionString)
      : AppInsights.setup();

    setup
      .setAutoDependencyCorrelation(true)
      .setAutoCollectRequests(true)
      .setAutoCollectPerformance(true, false)
      .setAutoCollectExceptions(true)
      .setAutoCollectDependencies(true)
      .setAutoCollectConsole(true)
      .setUseDiskRetryCaching(true)
      .setSendLiveMetrics(true)
      .setAutoCollectPreAggregatedMetrics(true)
      .setAutoCollectHeartbeat(false)
      .setAutoCollectIncomingRequestAzureFunctions(true)
      .setInternalLogging(false, true)
      .setDistributedTracingMode(AppInsights.DistributedTracingModes.AI_AND_W3C)
      .enableWebInstrumentation(false)
      .start();

    AppInsights.defaultClient.context.tags[AppInsights.defaultClient.context.keys.cloudRole] = this.appName;
    AppInsights.defaultClient.context.tags[AppInsights.defaultClient.context.keys.cloudRoleInstance] = this.hostname;
    AppInsights.defaultClient.commonProperties = {
      environment: this.config.get("NODE_ENV") || this.config.get("ENVIRONMENT") || "unknown",
      service: this.appName,
    };
    AppInsights.defaultClient.config.samplingPercentage = 70;
  }

  track({ logLevel, param }: { logLevel: string, param }) {
    const severity = this._severity[logLevel];

    const message = JSON.stringify({
      ...param,
      type: logLevel,
    });

    AppInsights?.defaultClient?.trackTrace({
      message,
      severity,
      properties: {
        exception: false
      }
    });

    if (logLevel == "error"){
        AppInsights.defaultClient?.trackException({
          exception: new Error(message),
          severity,
          properties: {
            exception: true
          }
        });
    }
  }
}