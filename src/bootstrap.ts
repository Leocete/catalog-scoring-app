import { INestApplication, ValidationPipe } from '@nestjs/common';

/**
 * Configure NestJS application with shared settings
 * Used by both traditional server (main.ts) and Lambda handler (lambda.ts)
 */
export function configureApp(app: INestApplication): void {
  // Enable validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Add other global configurations here:
  // - CORS
  // - Global filters
  // - Global interceptors
  // - etc.
}
