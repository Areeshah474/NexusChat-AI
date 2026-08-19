// Sentry must be imported and initialized before anything else in the app.
import './instrument';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Enable CORS so a separate frontend can call this API.
  app.enableCors();

  // Global validation for all incoming DTOs (class-validator).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties not defined in the DTO
      forbidNonWhitelisted: true, // throw an error on unknown properties
      transform: true, // auto-transform payloads to DTO instances
    }),
  );

  // --- Swagger / OpenAPI documentation ---
  const config = new DocumentBuilder()
    .setTitle("Areeshah's AI Chatbot API")
    .setDescription(
      'AI-powered chatbot built with NestJS + OpenAI, with Resend email delivery, ' +
        'Swagger documentation, and Sentry error monitoring.',
    )
    .setVersion('1.0')
    .addTag('chat', 'AI chatbot endpoints')
    .addTag('health', 'Service health check')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documentFactory());

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📘 Swagger docs available at: http://localhost:${port}/api/docs`);
}
void bootstrap();
