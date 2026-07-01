import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RawEvent } from '../persistence/entities/raw-event.entity';
import { IdempotencyKey } from '../persistence/entities/idempotency-key.entity';
import { PspRepository } from './psp.repository';
import { PspService } from './psp.service';
import { PspController } from './psp.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RawEvent, IdempotencyKey])],
  providers: [PspRepository, PspService],
  controllers: [PspController],
})
export class PspModule {}
