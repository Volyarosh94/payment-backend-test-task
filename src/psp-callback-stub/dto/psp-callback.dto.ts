import { IsString, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PspCallbackDto {
  @ApiProperty({ example: 'payment.completed' })
  @IsString()
  eventType: string;

  @ApiProperty({ example: { amount: 100, currency: 'USD' } })
  @IsObject()
  payload: Record<string, unknown>;
}
