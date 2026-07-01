import { IsString, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GspCallbackDto {
  @ApiProperty({ example: 'settlement.completed' })
  @IsString()
  eventType: string;

  @ApiProperty({ example: { amount: 500, currency: 'EUR' } })
  @IsObject()
  payload: Record<string, unknown>;
}
