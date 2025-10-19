import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealthCheck() {
    return {
      status: 'ok',
      service: 'Catalog Scoring & Suggestions API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}
