import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = Number(process.env.API_PORT ?? 3001);
  const prefix = process.env.API_PREFIX ?? 'api';
  const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.setGlobalPrefix(prefix);
  app.enableCors({ origin: origins, credentials: true });

  await app.listen(port);
  console.log(
    `${process.env.APP_NAME ?? 'PronoLeague'} API listening on http://localhost:${port}/${prefix}`,
  );
}

await bootstrap();
