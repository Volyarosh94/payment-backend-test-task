import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum EventSource {
  PSP = 'PSP',
  GSP = 'GSP',
}

@Entity('raw_events')
export class RawEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'brand_id' })
  brandId: string;

  @Column({ type: 'enum', enum: EventSource })
  source: EventSource;

  @Column({ name: 'event_type' })
  eventType: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  @Column({ name: 'idempotency_key' })
  idempotencyKey: string;

  @Column({ name: 'processed_at', nullable: true, type: 'timestamptz' })
  processedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
