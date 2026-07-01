import { Injectable, BadRequestException } from '@nestjs/common';
import { GspRepository } from './gsp.repository';
import { EventSource } from '../persistence/entities/raw-event.entity';
import { GspCallbackDto } from './dto/gsp-callback.dto';

@Injectable()
export class GspService {
  constructor(private readonly gspRepository: GspRepository) {}

  async handleCallback(
    brandId: string,
    idempotencyKey: string,
    dto: GspCallbackDto,
    provider?: string,
  ) {
    if (!idempotencyKey || !brandId) {
      throw new BadRequestException('idempotencyKey or brandId is required');
    }

    const existing = await this.gspRepository.findIdempotencyKey(
      idempotencyKey,
      brandId,
    );
    if (existing) {
      return existing.responseSnapshot;
    }

    const savedRawEvent = await this.gspRepository.saveRawEvent({
      brandId,
      source: EventSource.GSP,
      eventType: dto.eventType,
      payload: { ...dto.payload, provider },
      idempotencyKey,
    });

    const response = { received: true, eventId: savedRawEvent.id };

    await this.gspRepository.saveIdempotencyKey(
      idempotencyKey,
      brandId,
      response,
    );

    return response;
  }
}
