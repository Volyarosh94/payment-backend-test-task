import { Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { PspService } from '../psp.service';
import { PspRepository } from '../psp.repository';
import { EventSource } from '../../persistence/entities/raw-event.entity';

const mockRepo = {
  findIdempotencyKey: jest.fn(),
  saveIdempotencyKey: jest.fn(),
  saveRawEvent: jest.fn(),
};

const dto = { eventType: 'payment.completed', payload: { amount: 100 } };

describe('PspService', () => {
  let service: PspService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [PspService, { provide: PspRepository, useValue: mockRepo }],
    }).compile();

    service = module.get(PspService);
  });

  it('throws BadRequestException when idempotency key is missing', async () => {
    await expect(
      service.handleCallback(EventSource.PSP, 'brandA', '', dto),
    ).rejects.toThrow(BadRequestException);
  });

  it('saves event and returns response on first call', async () => {
    mockRepo.findIdempotencyKey.mockResolvedValue(null);
    mockRepo.saveRawEvent.mockResolvedValue({ id: 'event-uuid' });
    mockRepo.saveIdempotencyKey.mockResolvedValue({});

    const result = await service.handleCallback(
      EventSource.PSP,
      'brandA',
      'key-1',
      dto,
    );

    expect(result).toEqual({ received: true, eventId: 'event-uuid' });
    expect(mockRepo.saveRawEvent).toHaveBeenCalledTimes(1);
    expect(mockRepo.saveIdempotencyKey).toHaveBeenCalledTimes(1);
  });

  it('returns cached response on duplicate call without saving again', async () => {
    const cached = { received: true, eventId: 'event-uuid' };
    mockRepo.findIdempotencyKey.mockResolvedValue({ responseSnapshot: cached });

    const result = await service.handleCallback(
      EventSource.PSP,
      'brandA',
      'key-1',
      dto,
    );

    expect(result).toEqual(cached);
    expect(mockRepo.saveRawEvent).not.toHaveBeenCalled();
    expect(mockRepo.saveIdempotencyKey).not.toHaveBeenCalled();
  });
});
