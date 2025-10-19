import { Module } from '@nestjs/common';
import { CatalogController } from './controllers/catalog.controller';
import { CatalogService } from './services/catalog.service';
import { CatalogScoringService } from './services/catalog-scoring.service';
import { AiSuggestionsService } from './services/ai-suggestions.service';
import { CatalogRepository } from '../database/catalog.repository';
import { createDynamoDBClient } from '../common/config/dynamodb.config';

@Module({
  controllers: [CatalogController],
  providers: [
    CatalogService,
    CatalogScoringService,
    AiSuggestionsService,
    CatalogRepository,
    {
      provide: 'DYNAMODB_CLIENT',
      useFactory: () => createDynamoDBClient(),
    },
  ],
  exports: [CatalogService],
})
export class CatalogModule {}
