import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './persistence/entities/user.entity';
import { Session } from './persistence/entities/session.entity';
import { RawEvent } from './persistence/entities/raw-event.entity';
import { IdempotencyKey } from './persistence/entities/idempotency-key.entity';
import { IdentityModule } from './identity/identity.module';
import { PspModule } from './psp-callback-stub/psp.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', 'postgres'),
        database: config.get('DB_NAME', 'payment'),
        entities: [User, Session, RawEvent, IdempotencyKey],
        synchronize: config.get('NODE_ENV') !== 'production',
      }),
    }),
    IdentityModule,
    PspModule,
  ],
})
export class AppModule {}
