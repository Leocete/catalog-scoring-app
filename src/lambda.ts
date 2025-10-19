import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap';
import { configure } from '@codegenie/serverless-express';
import { Handler } from 'aws-lambda';

let cachedServer: Handler;

async function bootstrap(): Promise<Handler> {
  if (!cachedServer) {
    const app = await NestFactory.create(AppModule);

    // Apply shared configuration
    configureApp(app);

    await app.init();

    // Create serverless express adapter
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    cachedServer = configure({ app: app.getHttpAdapter().getInstance() });
  }

  return cachedServer;
}

// Lambda handler
export const handler: Handler = async (event, context, callback) => {
  const server = await bootstrap();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return server(event, context, callback);
};
