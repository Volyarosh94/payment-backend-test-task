import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { IdentityRepository } from './identity.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
@Injectable()
export class IdentityService {
  constructor(
    private readonly identityRepository: IdentityRepository,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.identityRepository.findUserByEmailAndBrand(
      dto.email,
      dto.brandId,
    );
    if (existing) {
      throw new ConflictException('User already exists for this brand');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.identityRepository.createUser({
      brandId: dto.brandId,
      email: dto.email,
      passwordHash,
    });

    return { id: user.id, email: user.email, brandId: user.brandId };
  }

  async login(dto: LoginDto) {
    const user = await this.identityRepository.findUserByEmailAndBrand(
      dto.email,
      dto.brandId,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwt.sign({ sub: user.id, brandId: user.brandId });
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    await this.identityRepository.createSession({
      userId: user.id,
      brandId: user.brandId,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    return { accessToken: token };
  }

  async logout(userId: string, brandId: string, token: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await this.identityRepository.deleteSession(userId, brandId, tokenHash);
    return { success: true };
  }

  async me(userId: string, brandId: string) {
    const user = await this.identityRepository.findUserById(userId, brandId);
    if (!user) {
      throw new UnauthorizedException();
    }
    return { id: user.id, email: user.email, brandId: user.brandId };
  }
}
