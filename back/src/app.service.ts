import { Injectable } from '@nestjs/common';

export interface HealthStatus {
  status: 'ok';
  app: string;
  env: string;
  uptimeSeconds: number;
  timestamp: string;
}

@Injectable()
export class AppService {
  getHello(): string {
    return `${process.env.APP_NAME ?? 'PronoLeague'} API`;
  }

  getHealth(): HealthStatus {
    return {
      status: 'ok',
      app: process.env.APP_NAME ?? 'PronoLeague',
      env: process.env.NODE_ENV ?? 'development',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
