import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Simple login method that generates a JWT for any user or guest.
   */
  async login(username: string) {
    const payload = { username, sub: 'guest_user_123' };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
