import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CatalogRepository } from '../../database/catalog.repository';
import { CatalogScoringService } from './catalog-scoring.service';
import { AiSuggestionsService } from './ai-suggestions.service';
import { CreateCatalogItemDto } from '../dto/create-catalog-item.dto';
import { AiSuggestionDto } from '../dto/ai-suggestion.dto';
import {
  CatalogItem,
  CatalogItemStatus,
} from '../entities/catalog-item.entity';
import {
  CatalogItemNotFoundException,
  InsufficientScoreException,
} from '../../common/exceptions/business.exception';

@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);

  constructor(
    private readonly repository: CatalogRepository,
    private readonly scoringService: CatalogScoringService,
    private readonly aiService: AiSuggestionsService,
  ) {}

  async create(dto: CreateCatalogItemDto): Promise<CatalogItem> {
    // Check for duplicate title
    const existingItem = await this.repository.findByTitle(dto.title);
    const isDuplicate = !!existingItem;

    // Calculate score
    const scoringBreakdown = this.scoringService.calculateScore(
      dto.title,
      dto.description,
      dto.category,
      dto.tags,
      isDuplicate,
    );

    const now = new Date().toISOString();
    const catalogItem = new CatalogItem({
      id: uuidv4(),
      title: dto.title,
      description: dto.description,
      category: dto.category,
      tags: dto.tags || [],
      score: scoringBreakdown.totalScore,
      status: CatalogItemStatus.PENDING,
      createdAt: now,
      updatedAt: now,
    });

    this.logger.log(
      `Creating catalog item with score: ${catalogItem.score} (duplicate: ${isDuplicate})`,
    );

    return await this.repository.create(catalogItem);
  }

  async findAll(): Promise<CatalogItem[]> {
    return await this.repository.findAll();
  }

  async findById(id: string): Promise<CatalogItem> {
    const item = await this.repository.findById(id);
    if (!item) {
      throw new CatalogItemNotFoundException(id);
    }
    return item;
  }

  async getSuggestions(id: string): Promise<AiSuggestionDto> {
    const item = await this.findById(id);

    return await this.aiService.generateSuggestions(
      item.title,
      item.description,
      item.category,
    );
  }

  async approve(id: string): Promise<CatalogItem> {
    const item = await this.findById(id);

    // Check if score is sufficient for approval
    if (!this.scoringService.canApprove(item.score)) {
      throw new InsufficientScoreException(item.score, 70);
    }

    const updatedItem = await this.repository.updateStatus(
      id,
      CatalogItemStatus.APPROVED,
    );

    this.logger.log(`Catalog item ${id} approved with score ${item.score}`);

    return updatedItem!;
  }

  async reject(id: string): Promise<CatalogItem> {
    const updatedItem = await this.repository.updateStatus(
      id,
      CatalogItemStatus.REJECTED,
    );

    this.logger.log(`Catalog item ${id} rejected`);

    return updatedItem!;
  }
}
