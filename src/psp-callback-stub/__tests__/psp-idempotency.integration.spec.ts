import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { default as request } from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RawEvent } from '../../persistence/entities/raw-event.entity';
import { IdempotencyKey } from '../../persistence/entities/idempotency-key.entity';
import { PspModule } from '../psp.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

type PspCallbackResponse = { received: boolean; eventId: string };

const IDEMPOTENCY_KEY = 'integration-test-key-001';
const BRAND_ID = 'brand-integration';

describe('PSP Callback — idempotency (integration)', () => {
  let app: INestApplication;
  let rawEventRepo: Repository<RawEvent>;
  let idempotencyRepo: Repository<IdempotencyKey>;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            type: 'postgres',
            host: config.get('DB_HOST', 'localhost'),
            port: config.get<number>('DB_PORT', 5433),
            username: config.get('DB_USER', 'postgres'),
            password: config.get('DB_PASSWORD', 'postgres'),
            database: config.get('DB_NAME', 'payment'),
            entities: [RawEvent, IdempotencyKey],
            synchronize: true,
          }),
        }),
        PspModule,
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    rawEventRepo = module.get(getRepositoryToken(RawEvent));
    idempotencyRepo = module.get(getRepositoryToken(IdempotencyKey));
  });

  afterAll(async () => {
    await idempotencyRepo.delete({ brandId: BRAND_ID });
    await rawEventRepo.delete({ brandId: BRAND_ID });
    await app.close();
  });

  it('persists event on first call and returns received:true', async () => {
    const res = await request(app.getHttpServer())
      .post('/webhooks/psp/stripe')
      .set('x-brand-id', BRAND_ID)
      .set('x-idempotency-key', IDEMPOTENCY_KEY)
      .send({ eventType: 'payment.completed', payload: { amount: 100 } });

    const body = res.body as PspCallbackResponse;
    expect(res.status).toBe(201);
    expect(body.received).toBe(true);
    expect(body.eventId).toBeDefined();

    const events = await rawEventRepo.find({ where: { brandId: BRAND_ID } });
    expect(events).toHaveLength(1);
  });

  it('returns same response on duplicate call without creating new event', async () => {
    const res = await request(app.getHttpServer())
      .post('/webhooks/psp/stripe')
      .set('x-brand-id', BRAND_ID)
      .set('x-idempotency-key', IDEMPOTENCY_KEY)
      .send({ eventType: 'payment.completed', payload: { amount: 100 } });

    const body = res.body as PspCallbackResponse;
    expect(res.status).toBe(201);
    expect(body.received).toBe(true);

    const events = await rawEventRepo.find({ where: { brandId: BRAND_ID } });
    expect(events).toHaveLength(1);
  });
});
