import {
  AppLoggerService,
  MancofSiemLogInput,
  getSafeErrorMetadata,
  getSiemConfigStatus,
  sanitizeSiemData,
} from './app-logger.service';

describe('MANCOF SIEM safeguards', () => {
  it('does not enable SIEM when the feature flag is absent', () => {
    expect(getSiemConfigStatus({})).toEqual({
      enabled: false,
      ready: false,
      missing: [],
      invalid: [],
    });
  });

  it('reports missing configuration without exposing values', () => {
    const status = getSiemConfigStatus({ ENABLE_SIEM_LOGS: 'true', APP_NAME: 'mancof' });

    expect(status.enabled).toBe(true);
    expect(status.ready).toBe(false);
    expect(status.missing).toContain('SIEM_LOGS_HOST');
    expect(status.missing).not.toContain('mancof');
  });

  it('redacts sensitive values and preserves safe correlation data', () => {
    expect(
      sanitizeSiemData({
        authorization: 'Bearer very-secret-token',
        xml: '<Invoice><Signature>secret</Signature></Invoice>',
        correlationId: 'corr-123',
        durationMs: 42,
      }),
    ).toEqual({
      authorization: '[REDACTED]',
      xml: '[REDACTED]',
      correlationId: 'corr-123',
      durationMs: 42,
    });
  });

  it('extracts only safe error metadata', () => {
    expect(getSafeErrorMetadata({ name: 'ProcessingError', code: 'RMQ_FAILED', secret: 'hidden' })).toEqual({
      errorName: 'ProcessingError',
      errorCode: 'RMQ_FAILED',
    });
  });

  it('emits the startup and RabbitMQ lifecycle events safely', () => {
    const info = jest.fn();
    const service = Object.create(AppLoggerService.prototype) as {
      siemLogger: { info: jest.Mock };
      cls: { getId: () => string; get: () => Record<string, never> };
      onModuleInit: () => void;
      siem: (input: MancofSiemLogInput) => void;
    };
    service.siemLogger = { info };
    service.cls = { getId: () => 'corr-123', get: () => ({}) };

    service.onModuleInit();
    service.siem({ event: 'mancof_rmq_processing_started', transport: 'rmq', status: 'started' });
    service.siem({ event: 'mancof_rmq_processing_succeeded', transport: 'rmq', status: 'success' });
    service.siem({ event: 'mancof_rmq_processing_failed', transport: 'rmq', status: 'failed' });

    expect(info.mock.calls.map(([event]) => event)).toEqual([
      'mancof_app_started',
      'mancof_rmq_processing_started',
      'mancof_rmq_processing_succeeded',
      'mancof_rmq_processing_failed',
    ]);
  });

  it('does not propagate SIEM transport failures', () => {
    const service = Object.create(AppLoggerService.prototype) as {
      siemLogger: { info: jest.Mock };
      cls: { getId: () => string; get: () => Record<string, never> };
      siem: (input: MancofSiemLogInput) => void;
    };
    service.siemLogger = { info: jest.fn(() => { throw new Error('transport unavailable'); }) };
    service.cls = { getId: () => 'corr-123', get: () => ({}) };

    expect(() => service.siem({
      event: 'mancof_rmq_processing_failed',
      transport: 'rmq',
      status: 'failed',
    })).not.toThrow();
  });
});
