import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  RawEvent,
  EventSource,
} from '../persistence/entities/raw-event.entity';
import { IdempotencyKey } from '../persistence/entities/idempotency-key.entity';

@Injectable()
export class GspRepository {
  constructor(
    @InjectRepository(RawEvent)
    private readonly rawEvents: Repository<RawEvent>,
    @InjectRepository(IdempotencyKey)
    private readonly idempotencyKeys: Repository<IdempotencyKey>,
  ) {}

  findIdempotencyKey(key: string, brandId: string) {
    return this.idempotencyKeys.findOne({ where: { key, brandId } });
  }

  saveIdempotencyKey(
    key: string,
    brandId: string,
    responseSnapshot: Record<string, unknown>,
  ) {
    return this.idempotencyKeys.save(
      this.idempotencyKeys.create({ key, brandId, responseSnapshot }),
    );
  }

  saveRawEvent(data: {
    brandId: string;
    source: EventSource;
    eventType: string;
    payload: Record<string, unknown>;
    idempotencyKey: string;
  }) {
    return this.rawEvents.save(this.rawEvents.create(data));
  }
}
