import { Controller, Post, Body, Headers, Param } from '@nestjs/common';
import { ApiHeader, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PspService } from './psp.service';
import { PspCallbackDto } from './dto/psp-callback.dto';
import { EventSource } from '../persistence/entities/raw-event.entity';

@ApiTags('PSP Webhooks')
@ApiHeader({ name: 'x-brand-id', required: true, example: 'brand-acme' })
@ApiHeader({ name: 'x-idempotency-key', required: true, example: 'evt_001' })
@Controller('webhooks')
export class PspController {
  constructor(private readonly pspService: PspService) {}

  @ApiParam({ name: 'provider', example: 'stripe' })
  @ApiResponse({ status: 201, description: 'Event received and persisted' })
  @ApiResponse({
    status: 400,
    description: 'Missing brandId or idempotency key',
  })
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
