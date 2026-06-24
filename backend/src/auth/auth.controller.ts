import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Generates a JWT token for the user/guest.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login and obtain a JWT token' })
  @ApiResponse({ status: 200, description: 'JWT token returned.' })
  login(@Body() body: { username?: string }) {
    const username = body.username || 'guest';
    return this.authService.login(username);
  }
}
