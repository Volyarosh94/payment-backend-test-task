import { Injectable, BadRequestException } from '@nestjs/common';
import { PspRepository } from './psp.repository';
import { EventSource } from '../persistence/entities/raw-event.entity';
import { PspCallbackDto } from './dto/psp-callback.dto';

@Injectable()
export class PspService {
  constructor(private readonly pspRepository: PspRepository) {}

  async handleCallback(
    source: EventSource,
    brandId: string,
    idempotencyKey: string,
    dto: PspCallbackDto,
    provider?: string,
  ) {
    if (!idempotencyKey || !brandId) {
      throw new BadRequestException('idempotencyKey or brandId is required ');
    }

    const existing = await this.pspRepository.findIdempotencyKey(
      idempotencyKey,
      brandId,
    );
    if (existing) {
      return existing.responseSnapshot;
    }

    const savedRawEvent = await this.pspRepository.saveRawEvent({
      brandId,
      source,
      eventType: dto.eventType,
      payload: { ...dto.payload, provider },
      idempotencyKey,
    });

    const response = { received: true, eventId: savedRawEvent.id };

    await this.pspRepository.saveIdempotencyKey(
      idempotencyKey,
      brandId,
      response,
    );

    return response;
  }
}
