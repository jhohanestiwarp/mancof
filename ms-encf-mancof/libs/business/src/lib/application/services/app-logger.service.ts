import { Injectable, LoggerService, LogLevel, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { hostname } from "os";
import type { AppLogger } from '@apap/logger';
import { AppInsightsLoggerService } from "./app-insights-logger.service";
import { ClsService } from "nestjs-cls";
import { TypedClsStore } from "../../common";

export type MancofSiemEvent =
  | 'mancof_app_started'
  | 'mancof_rmq_processing_started'
  | 'mancof_rmq_processing_succeeded'
  | 'mancof_rmq_processing_failed';

export interface MancofSiemLogInput {
  event: MancofSiemEvent;
  transport: 'rmq' | 'app';
  operation?: string;
  status: 'started' | 'success' | 'failed';
  durationMs?: number;
  correlationId?: string;
  traceId?: string;
  errorName?: string;
  errorCode?: string | number;
}

export interface SiemConfigStatus {
  enabled: boolean;
  ready: boolean;
  missing: string[];
  invalid: string[];
}

export function getSafeErrorMetadata(error: unknown): { errorName: string; errorCode?: string | number } {
  if (error !== null && typeof error === 'object') {
    const candidate = error as { name?: unknown; code?: unknown };
    return {
      errorName: typeof candidate.name === 'string' && candidate.name ? candidate.name.slice(0, 100) : 'Error',
      ...(typeof candidate.code === 'string' || typeof candidate.code === 'number'
        ? { errorCode: candidate.code }
        : {}),
    };
  }
  return { errorName: 'Error' };
}

const SIEM_REQUIRED_STRING_ENV = [
  'APP_NAME',
  'APP_VERSION',
  'APP_DESCRIPTION',
  'TRACE_ID_KEY',
  'APP_DOMAIN',
  'SIEM_LOGS_HOST',
];
const SIEM_REQUIRED_NUMBER_ENV = ['SIEM_LOGS_PORT'];
const SIEM_FORWARDED_LEVEL = 'info';
const SENSITIVE_KEYS = [
  'authorization', 'token', 'password', 'secret', 'apikey', 'cookie',
  'connectionstring', 'xml', 'signature', 'certificate', 'p12', 'pfx',
  'ncf', 'monto', 'amount', 'itbis', 'account', 'card', 'email', 'phone',
  'nombre', 'direccion',
];
const SENSITIVE_PATTERNS = [
  /-----BEGIN [A-Z ]+-----/,
  /<\?xml|<\/?[A-Za-z][\w:.-]*[\s/>]/,
  /\bey[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/,
  /\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/i,
  /[^\s@]+@[^\s@]+\.[^\s@]+/,
];

export function getSiemConfigStatus(env: NodeJS.ProcessEnv = process.env): SiemConfigStatus {
  const flag = env.ENABLE_SIEM_LOGS;
  if (flag === undefined || flag === '' || flag.toLowerCase() === 'false') {
    return { enabled: false, ready: false, missing: [], invalid: [] };
  }
  if (flag.toLowerCase() !== 'true') {
    return { enabled: false, ready: false, missing: [], invalid: ['ENABLE_SIEM_LOGS'] };
  }

  const missing = [...SIEM_REQUIRED_STRING_ENV, ...SIEM_REQUIRED_NUMBER_ENV]
    .filter((name) => (env[name] ?? '').trim() === '');
  const invalid = [
    ...SIEM_REQUIRED_NUMBER_ENV.filter(
      (name) => !missing.includes(name) && !/^(0|[1-9]\d{0,14})$/.test(env[name] as string),
    ),
    ...(env.SIEM_LOG_LEVEL !== undefined && env.SIEM_LOG_LEVEL !== SIEM_FORWARDED_LEVEL
      ? ['SIEM_LOG_LEVEL']
      : []),
  ];
  return { enabled: true, ready: missing.length === 0 && invalid.length === 0, missing, invalid };
}

export function sanitizeSiemData(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    return SENSITIVE_PATTERNS.some((pattern) => pattern.test(value))
      ? '[REDACTED]'
      : value.length > 200 ? `${value.slice(0, 200)}...` : value;
  }
  if (depth >= 5) return '[TRUNCATED]';
  if (value instanceof Error) return { errorName: value.name, errorCode: (value as Error & { code?: string }).code };
  if (Array.isArray(value)) return value.slice(0, 25).map((item) => sanitizeSiemData(item, depth + 1));
  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        SENSITIVE_KEYS.some((sensitive) => key.toLowerCase().replace(/[^a-z0-9]/g, '').includes(sensitive))
          ? '[REDACTED]'
          : sanitizeSiemData(item, depth + 1),
      ]),
    );
  }
  return '[UNSUPPORTED]';
}

@Injectable()
export class AppLoggerService implements LoggerService, OnModuleInit {
  private readonly isProdAndDebug: boolean;
  private readonly logger: AppLogger;
  private readonly siemLogger?: AppLogger;

  constructor(
    private readonly config: ConfigService,
    private readonly cls: ClsService<TypedClsStore>,
    private readonly appInsightsLogger: AppInsightsLoggerService
  ) {
    const app_mode = this.config.get('APP_MODE') == "log" ? "info" : this.config.get('APP_MODE');
    this.isProdAndDebug = ["debug", "verbose"].includes(app_mode) && this.config.get('PRODUCTION') == "true";
    const { AppLogger: AppLoggerClass } = require('@apap/logger') as typeof import('@apap/logger');
    this.logger = new AppLoggerClass({
      appName: this.config.get('APP_NAME') ?? 'ms-encf-mancof',
      appVersion: this.config.get('APP_VERSION') ?? '0.0.0',
      description: this.config.get('APP_DESCRIPTION') ?? 'MS ENCF MANCOF',
      appMode: app_mode ?? 'info',
      appDomain: this.config.get('APP_DOMAIN') ?? 'encf',
      instanceName: this.config.get('INSTANCE_NAME') ?? process.env.POD_ID ?? hostname(),
      environment: process.env.NODE_ENV ?? this.config.get('ENVIRONMENT') ?? 'development',
    });
    this.siemLogger = this.initSiemLogger(app_mode);
  }

  onModuleInit() {
    this.siem({
      event: 'mancof_app_started',
      transport: 'app',
      status: 'started',
      operation: 'application_startup',
    });
  }

  isSiemEnabled(): boolean {
    return this.siemLogger !== undefined;
  }

  private initSiemLogger(appMode: string): AppLogger | undefined {
    const status = getSiemConfigStatus();
    if (!status.ready) {
      if (status.enabled || status.invalid.length > 0) {
        console.warn('[SIEM] Integración deshabilitada.', {
          missing: status.missing,
          invalid: status.invalid,
        });
      }
      return undefined;
    }

    try {
      const { AppLogger: AppLoggerClass } = require('@apap/logger') as typeof import('@apap/logger');
      return new AppLoggerClass({
        appName: this.config.get('APP_NAME') ?? process.env.APP_NAME,
        appVersion: this.config.get('APP_VERSION') ?? process.env.APP_VERSION,
        description: this.config.get('APP_DESCRIPTION') ?? process.env.APP_DESCRIPTION,
        appMode: appMode ?? 'info',
        appDomain: this.config.get('APP_DOMAIN') ?? process.env.APP_DOMAIN,
        instanceName: this.config.get('INSTANCE_NAME') ?? process.env.POD_ID ?? hostname(),
        environment: process.env.NODE_ENV ?? 'development',
      });
    } catch (error) {
      console.warn('[SIEM] No fue posible inicializar la integración.', getSafeErrorMetadata(error));
      return undefined;
    }
  }

  siem(input: MancofSiemLogInput): void {
    if (!this.siemLogger) return;
    try {
      const attributes = sanitizeSiemData(
        Object.fromEntries(
          Object.entries({
            requestId: input.correlationId ?? this.cls.getId?.(),
            transport: input.transport,
            operation: input.operation,
            status: input.status,
            durationMs: input.durationMs,
            traceId: input.traceId ?? (this.cls.get() as { traceId?: string } | undefined)?.traceId,
            errorName: input.errorName,
            errorCode: input.errorCode,
          }).filter(([, value]) => value !== undefined),
        ),
      ) as Record<string, unknown>;
      this.siemLogger.info(input.event, 'ms-encf-mancof', attributes);
    } catch (error) {
      console.warn('[SIEM] No fue posible registrar el evento.', input.event, getSafeErrorMetadata(error));
    }
  }

  out(action: LogLevel, message: any, ...optionalParams: any[]) {
    const { identity = {} as any } = this.cls.get() ?? {};
    if(typeof message== "string")
      message=message.replaceAccentedVowels();

    const [context, ...rest] = optionalParams.reverse();
    message = {
      message,
      user: identity.username ?? "system",
      context,
      body: rest
    };

    const text = typeof message.message === 'string' ? message.message : String(message.message);
    const attributes = { ...message, message: undefined };
    const logMethod = action === 'error' ? 'error' : action === 'warn' ? 'warn' : action === 'debug' ? 'debug' : action === 'verbose' ? 'debug' : 'info';
    this.logger[logMethod](text, 'ms-encf-mancof', attributes);
    this.track(action, message);
  }

  log(message: any, ...optionalParams: any[]) {
    this.out("log", message, ...optionalParams);
  }

  verbose(message: any, ...optionalParams: any[]) {
    this.out("verbose", message, ...optionalParams);
  }

  errorPrefix = 'ms-encf-mancof-ERROR';
  error(message?: any, ...optionalParams: unknown[]): void {
    if (typeof message?.includes == "undefined" || (typeof message.includes == "function" && !message.includes(this.errorPrefix))) {
      typeof message == "string" && (message = `${this.errorPrefix}:${message}`.replaceAccentedVowels());

      const errorStackTraceLength: number = 400;
      if (typeof message == "object") {
        optionalParams.unshift(message);

        const err = message?.err || message?.error || message;
        if (err instanceof Error) {
          message = `${this.errorPrefix}:${err.message}`;
          optionalParams.splice(0, 0, { stackTrace: err.stack.slice(0, errorStackTraceLength).concat('...') });
        } else {
          message = `${this.errorPrefix}:${String(message)}`;
        }
      }
      else{
        optionalParams.forEach((item: any, index) => {
          let itemError = item?.error || item;
          if(itemError instanceof Error){
            optionalParams.splice(index, 1, { stackTrace: itemError.stack.slice(0, errorStackTraceLength).concat('...') });
          }
        });
      }
    }
    this.out("error", typeof message === 'string' ? message.replaceAccentedVowels() : message, ...optionalParams);
  }

  warn(message?: any, ...optionalParams: unknown[]): void {
    this.out("warn", message, ...optionalParams);
  }

  debug(message?: any, ...optionalParams: unknown[]): void {
    this.out("debug", message, ...optionalParams);
  }

  track(logLevel: LogLevel, param) {
    if (this.isProdAndDebug) return;

    try {
      this.appInsightsLogger.track({ logLevel, param });
    } catch (error) {
      this.logger.error('Error enviando log a AppInsights', 'ms-encf-mancof', {
        error: getSafeErrorMetadata(error),
        message: param.message,
        body: param.body,
      });
    }
  }

  setLogLevels(levels: LogLevel[]) {
    this.logger.winstonLogger.logger.level = levels[0] === 'verbose' ? 'debug' : levels[0];
  }
}