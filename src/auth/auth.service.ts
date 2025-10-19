import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User, UserRole } from './interfaces/user.interface';

/**
 * Simple authentication service using hardcoded tokens for testing.
 *
 * Available test tokens:
 * - admin-token-123: Admin user with full access
 * - user-token-456: Regular user with limited access
 */
@Injectable()
export class AuthService {
  // Dummy tokens for testing purposes
  private readonly tokens = new Map<string, User>([
    [
      'admin-token-123',
      {
        id: '1',
        username: 'admin',
        role: UserRole.ADMIN,
      },
    ],
    [
      'user-token-456',
      {
        id: '2',
        username: 'user',
        role: UserRole.USER,
      },
    ],
  ]);

  /**
   * Validates a bearer token and returns the associated user
   * @param token - The bearer token to validate
   * @returns The user associated with the token
   * @throws UnauthorizedException if token is invalid
   */
  validateToken(token: string): User {
    const user = this.tokens.get(token);
    if (!user) {
      throw new UnauthorizedException('Invalid authentication token');
    }
    return user;
  }

  /**
   * Gets all available test tokens (for documentation purposes)
   */
  getTestTokens(): { admin: string; user: string } {
    return {
      admin: 'admin-token-123',
      user: 'user-token-456',
    };
  }
}
