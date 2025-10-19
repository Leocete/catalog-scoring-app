import { Injectable } from '@nestjs/common';

export interface ScoringBreakdown {
  baseScore: number;
  titleScore: number;
  descriptionScore: number;
  categoryScore: number;
  tagsScore: number;
  duplicateScore: number;
  totalScore: number;
}

@Injectable()
export class CatalogScoringService {
  /**
   * Calculate quality score for a catalog item based on predefined rules
   *
   * Scoring Rules:
   * - Start with 40 points (base)
   * - +20 if title length is between 12 and 50 characters
   * - +15 if description length is 60 characters or more
   * - +10 if category is provided
   * - +10 if 1-3 tags are provided, +20 if more than 3 tags
   * - +5 if no duplicate title is detected
   */
  calculateScore(
    title: string,
    description: string,
    category?: string,
    tags?: string[],
    isDuplicate = false,
  ): ScoringBreakdown {
    let score = 40; // Base score
    const breakdown: ScoringBreakdown = {
      baseScore: 40,
      titleScore: 0,
      descriptionScore: 0,
      categoryScore: 0,
      tagsScore: 0,
      duplicateScore: 0,
      totalScore: 0,
    };

    // Title length check: +20 if between 12 and 50 characters
    if (title.length >= 12 && title.length <= 50) {
      score += 20;
      breakdown.titleScore = 20;
    }

    // Description length check: +15 if 60 characters or more
    if (description.length >= 60) {
      score += 15;
      breakdown.descriptionScore = 15;
    }

    // Category check: +10 if provided
    if (category && category.trim().length > 0) {
      score += 10;
      breakdown.categoryScore = 10;
    }

    // Tags check: +10 if 1-3 tags, +20 if more than 3 tags
    if (tags && tags.length > 0) {
      if (tags.length >= 1 && tags.length <= 3) {
        score += 10;
        breakdown.tagsScore = 10;
      } else if (tags.length > 3) {
        score += 20;
        breakdown.tagsScore = 20;
      }
    }

    // Duplicate check: +5 if no duplicate title detected
    if (!isDuplicate) {
      score += 5;
      breakdown.duplicateScore = 5;
    }

    breakdown.totalScore = score;
    return breakdown;
  }

  /**
   * Check if score meets approval threshold
   */
  canApprove(score: number): boolean {
    return score >= 70;
  }
}
