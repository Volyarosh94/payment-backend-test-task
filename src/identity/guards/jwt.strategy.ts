import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import * as crypto from 'crypto';
import { IdentityRepository } from '../identity.repository';

export interface JwtPayload {
  sub: string;
  brandId: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly identityRepository: IdentityRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('JWT_SECRET', 'dev_secret'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    if (!payload.sub || !payload.brandId) {
      throw new UnauthorizedException('Sub or brandId is required');
    }

    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req) ?? '';
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const session = await this.identityRepository.findSession(
      payload.sub,
      payload.brandId,
      tokenHash,
    );
    if (!session) {
      throw new UnauthorizedException('Session expired or logged out');
    }

    return { userId: payload.sub, brandId: payload.brandId };
  }
}
