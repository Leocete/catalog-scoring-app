import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { AiSuggestionDto } from '../dto/ai-suggestion.dto';

@Injectable()
export class AiSuggestionsService {
  private readonly logger = new Logger(AiSuggestionsService.name);
  private readonly openai: OpenAI | null;

  constructor() {
    // Initialize OpenAI only if API key is provided
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    } else {
      this.logger.warn(
        'OpenAI API key not provided. AI suggestions will return fallback responses.',
      );
      this.openai = null;
    }
  }

  async generateSuggestions(
    title: string,
    description: string,
    category?: string,
  ): Promise<AiSuggestionDto> {
    if (!this.openai) {
      return this.getFallbackSuggestions(title, description);
    }

    try {
      const prompt = this.buildPrompt(title, description, category);

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful assistant that improves catalog item titles and descriptions. ' +
              'Provide concise, clear, and engaging suggestions that are optimized for search and user engagement.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const response = completion.choices[0]?.message?.content;

      if (!response) {
        return this.getFallbackSuggestions(title, description);
      }

      return this.parseAiResponse(response, title, description);
    } catch (error) {
      this.logger.error('Failed to generate AI suggestions', error);
      return this.getFallbackSuggestions(title, description);
    }
  }

  private buildPrompt(
    title: string,
    description: string,
    category?: string,
  ): string {
    let prompt = `I have a catalog item with the following details:\n\n`;
    prompt += `Title: "${title}"\n`;
    prompt += `Description: "${description}"\n`;
    if (category) {
      prompt += `Category: "${category}"\n`;
    }
    prompt += `\nPlease suggest improvements for both the title and description. `;
    prompt += `The title should be between 12-50 characters for optimal scoring. `;
    prompt += `The description should be at least 60 characters. `;
    prompt += `\nProvide your response in the following format:\n`;
    prompt += `TITLE: [improved title]\n`;
    prompt += `DESCRIPTION: [improved description]\n`;
    prompt += `REASONING: [brief explanation of changes]`;

    return prompt;
  }

  private parseAiResponse(
    response: string,
    originalTitle: string,
    originalDescription: string,
  ): AiSuggestionDto {
    const titleMatch = response.match(/TITLE:\s*(.+?)(?:\n|$)/i);
    const descriptionMatch = response.match(
      /DESCRIPTION:\s*(.+?)(?:\n|REASONING:|$)/is,
    );
    const reasoningMatch = response.match(/REASONING:\s*(.+?)$/is);

    return {
      suggestedTitle: titleMatch
        ? titleMatch[1].trim()
        : this.improveTitleFallback(originalTitle),
      suggestedDescription: descriptionMatch
        ? descriptionMatch[1].trim()
        : this.improveDescriptionFallback(originalDescription),
      reasoning: reasoningMatch ? reasoningMatch[1].trim() : undefined,
    };
  }

  private getFallbackSuggestions(
    title: string,
    description: string,
  ): AiSuggestionDto {
    return {
      suggestedTitle: this.improveTitleFallback(title),
      suggestedDescription: this.improveDescriptionFallback(description),
      reasoning:
        'AI service unavailable. Suggestions generated using rule-based improvements.',
    };
  }

  private improveTitleFallback(title: string): string {
    // Capitalize first letter of each word
    let improved = title
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    // Ensure title is within optimal range (12-50 characters)
    if (improved.length < 12) {
      improved = `${improved} - Premium Quality`;
    } else if (improved.length > 50) {
      improved = improved.substring(0, 47) + '...';
    }

    return improved;
  }

  private improveDescriptionFallback(description: string): string {
    // Ensure description is at least 60 characters
    if (description.length < 60) {
      return `${description}. This high-quality item offers excellent value and meets the highest standards.`;
    }

    // Capitalize first letter
    return description.charAt(0).toUpperCase() + description.slice(1);
  }
}
