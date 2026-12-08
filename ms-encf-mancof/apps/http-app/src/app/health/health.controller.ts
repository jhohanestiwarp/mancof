import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HttpHealthIndicator, MemoryHealthIndicator } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';
import * as https from 'https'; // Asegúrate de importar https

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly http: HttpHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    private readonly config: ConfigService,
  ) { }

  @Get()
  @HealthCheck()
  async healthCheck() {
    const dgii_ecf = this.config.get("DGII_ECF_DOMAIN_URL");
    const httpsAgent = new https.Agent({
      rejectUnauthorized: false, // Ignora la verificación del certificado SSL
    });

    return this.health.check([
      // Checker para determinar la salud de la memoria del micro (llegado a 800mb)
      () => this.memory.checkHeap('memory_heap', 800 * 1024 * 1024),
      // Checker para determinar la salud de un endpoint
      () =>
        this.http.pingCheck(
          dgii_ecf,
          dgii_ecf,
          { httpsAgent }
        ),
    ]);
  }
}
