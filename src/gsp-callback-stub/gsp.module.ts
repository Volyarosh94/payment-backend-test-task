import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RawEvent } from '../persistence/entities/raw-event.entity';
import { IdempotencyKey } from '../persistence/entities/idempotency-key.entity';
import { GspRepository } from './gsp.repository';
import { GspService } from './gsp.service';
import { GspController } from './gsp.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RawEvent, IdempotencyKey])],
  providers: [GspRepository, GspService],
  controllers: [GspController],
})
export class GspModule {}
