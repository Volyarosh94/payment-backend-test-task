import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { IdentityService } from './identity.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller()
export class IdentityController {
  constructor(private readonly identityService: IdentityService) {}

  @Post('auth/register')
  register(@Body() dto: RegisterDto) {
    return this.identityService.register(dto);
  }

  @Post('auth/login')
  login(@Body() dto: LoginDto) {
    return this.identityService.login(dto);
  }

  @Post('auth/logout')
  @UseGuards(JwtAuthGuard)
  logout(@Req() req: Request & { user: { userId: string; brandId: string } }) {
    const token = req.headers.authorization?.split(' ')[1] ?? '';
    return this.identityService.logout(
      req.user.userId,
      req.user.brandId,
      token,
    );
  }

  @Get('profile/me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: Request & { user: { userId: string; brandId: string } }) {
    return this.identityService.me(req.user.userId, req.user.brandId);
  }
}
