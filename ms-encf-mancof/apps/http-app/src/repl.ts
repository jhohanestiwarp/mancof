
import { repl } from '@nestjs/core';
import { AppModule } from './app';
import { ReplModule } from '@ms-encf-mancof/business';


async function bootstrap() {
  const app = await repl(ReplModule.forRoot({
    imports: [AppModule]
  }));

  app.setupHistory('./nestjs_repl_history', () => void 0);
}
bootstrap();
