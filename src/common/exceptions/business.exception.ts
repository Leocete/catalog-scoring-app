import { HttpException, HttpStatus } from '@nestjs/common';

export class CatalogItemNotFoundException extends HttpException {
  constructor(id: string) {
    super(`Catalog item with ID ${id} not found`, HttpStatus.NOT_FOUND);
  }
}

export class DuplicateTitleException extends HttpException {
  constructor(title: string) {
    super(
      `A catalog item with the title "${title}" already exists`,
      HttpStatus.CONFLICT,
    );
  }
}

export class InsufficientScoreException extends HttpException {
  constructor(currentScore: number, requiredScore: number) {
    super(
      `Cannot approve item. Current score: ${currentScore}, Required score: ${requiredScore}`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class InvalidStatusTransitionException extends HttpException {
  constructor(currentStatus: string, newStatus: string) {
    super(
      `Invalid status transition from ${currentStatus} to ${newStatus}`,
      HttpStatus.BAD_REQUEST,
    );
  }
}
