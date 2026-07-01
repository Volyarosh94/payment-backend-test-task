import { IsString, IsObject } from 'class-validator';

export class GspCallbackDto {
  @IsString()
  eventType: string;

  @IsObject()
  payload: Record<string, unknown>;
}
