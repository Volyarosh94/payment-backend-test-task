import { Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { GspService } from '../gsp.service';
import { GspRepository } from '../gsp.repository';

const mockRepo = {
  findIdempotencyKey: jest.fn(),
  saveIdempotencyKey: jest.fn(),
  saveRawEvent: jest.fn(),
};

const dto = { eventType: 'settlement.completed', payload: { amount: 500 } };

describe('GspService — tenant isolation', () => {
  let service: GspService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [GspService, { provide: GspRepository, useValue: mockRepo }],
    }).compile();

    service = module.get(GspService);
  });

  it('stores event scoped to brandA — brandB cannot see it', async () => {
    mockRepo.findIdempotencyKey.mockResolvedValue(null);
    mockRepo.saveRawEvent.mockResolvedValue({ id: 'event-1' });
    mockRepo.saveIdempotencyKey.mockResolvedValue({});

    await service.handleCallback('brandA', 'key-1', dto);

    expect(mockRepo.saveRawEvent).toHaveBeenCalledWith(
      expect.objectContaining({ brandId: 'brandA' }),
    );
    expect(mockRepo.saveRawEvent).not.toHaveBeenCalledWith(
      expect.objectContaining({ brandId: 'brandB' }),
    );
  });

  it('idempotency key is scoped per brand — same key for brandB is not a duplicate of brandA', async () => {
    mockRepo.findIdempotencyKey.mockResolvedValue(null);
    mockRepo.saveRawEvent.mockResolvedValue({ id: 'event-2' });
    mockRepo.saveIdempotencyKey.mockResolvedValue({});

    await service.handleCallback('brandB', 'key-1', dto);

    expect(mockRepo.findIdempotencyKey).toHaveBeenCalledWith('key-1', 'brandB');
    expect(mockRepo.saveRawEvent).toHaveBeenCalledWith(
      expect.objectContaining({ brandId: 'brandB' }),
    );
  });

  it('throws BadRequestException when brandId is missing', async () => {
    await expect(service.handleCallback('', 'key-1', dto)).rejects.toThrow(
      BadRequestException,
    );
  });
});
