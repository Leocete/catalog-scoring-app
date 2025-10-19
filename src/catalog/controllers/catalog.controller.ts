import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CatalogService } from '../services/catalog.service';
import { CreateCatalogItemDto } from '../dto/create-catalog-item.dto';
import { CatalogItem } from '../entities/catalog-item.entity';
import { AiSuggestionDto } from '../dto/ai-suggestion.dto';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Public } from '../../auth/decorators/public.decorator';
import { UserRole } from '../../auth/interfaces/user.interface';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post()
  @Roles(UserRole.USER, UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateCatalogItemDto): Promise<CatalogItem> {
    return await this.catalogService.create(createDto);
  }

  @Get()
  @Public()
  async findAll(): Promise<CatalogItem[]> {
    return await this.catalogService.findAll();
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id') id: string): Promise<CatalogItem> {
    return await this.catalogService.findById(id);
  }

  @Get(':id/suggestions')
  @Public()
  async getSuggestions(@Param('id') id: string): Promise<AiSuggestionDto> {
    return await this.catalogService.getSuggestions(id);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async approve(@Param('id') id: string): Promise<CatalogItem> {
    return await this.catalogService.approve(id);
  }

  @Post(':id/reject')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async reject(@Param('id') id: string): Promise<CatalogItem> {
    return await this.catalogService.reject(id);
  }
}
