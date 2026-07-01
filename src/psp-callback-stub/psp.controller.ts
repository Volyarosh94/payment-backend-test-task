import { Controller, Post, Body, Headers, Param } from '@nestjs/common';
import { PspService } from './psp.service';
import { PspCallbackDto } from './dto/psp-callback.dto';
import { EventSource } from '../persistence/entities/raw-event.entity';

@Controller('webhooks')
export class PspController {
  constructor(private readonly pspService: PspService) {}

  @Post('psp/:provider')
  handlePsp(
    @Param('provider') provider: string,
    @Headers('x-brand-id') brandId: string,
    @Headers('x-idempotency-key') idempotencyKey: string,
    @Body() dto: PspCallbackDto,
  ) {
    return this.pspService.handleCallback(
      EventSource.PSP,
      brandId,
      idempotencyKey,
      dto,
      provider,
    );
  }
}
