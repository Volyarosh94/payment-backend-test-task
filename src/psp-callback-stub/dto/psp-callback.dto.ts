import { IsString, IsObject } from 'class-validator';

export class PspCallbackDto {
  @IsString()
  eventType: string;

  @IsObject()
  payload: Record<string, unknown>;
}
