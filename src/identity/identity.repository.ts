import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../persistence/entities/user.entity';
import { Session } from '../persistence/entities/session.entity';

@Injectable()
export class IdentityRepository {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Session) private readonly sessions: Repository<Session>,
  ) {}

  findUserByEmailAndBrand(email: string, brandId: string) {
    return this.users.findOne({ where: { email, brandId } });
  }

  findUserById(id: string, brandId: string) {
    return this.users.findOne({ where: { id, brandId } });
  }

  createUser(data: Pick<User, 'brandId' | 'email' | 'passwordHash'>) {
    return this.users.save(this.users.create(data));
  }

  createSession(
    data: Pick<Session, 'userId' | 'brandId' | 'tokenHash' | 'expiresAt'>,
  ) {
    return this.sessions.save(this.sessions.create(data));
  }

  findSession(userId: string, brandId: string, tokenHash: string) {
    return this.sessions.findOne({ where: { userId, brandId, tokenHash } });
  }

  deleteSession(userId: string, brandId: string, tokenHash: string) {
    return this.sessions.delete({ userId, brandId, tokenHash });
  }
}
