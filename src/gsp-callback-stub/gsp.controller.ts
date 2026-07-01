import {
  Controller,
  Post,
  Body,
  Headers,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { ApiHeader, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GspService } from './gsp.service';
import { GspCallbackDto } from './dto/gsp-callback.dto';

@ApiTags('GSP Webhooks')
@ApiHeader({ name: 'x-brand-id', required: true, example: 'brand-acme' })
@ApiHeader({ name: 'x-idempotency-key', required: true, example: 'evt_001' })
@Controller('webhooks')
export class GspController {
  constructor(private readonly gspService: GspService) {}

  @ApiParam({ name: 'provider', example: 'braintree' })
  @ApiResponse({ status: 201, description: 'Event received and persisted' })
  @ApiResponse({
    status: 400,
    description: 'Missing brandId or idempotency key',
  })
  @Post('gsp/:provider')
  handleGsp(
    @Param('provider') provider: string,
    @Headers('x-brand-id') brandId: string,
    @Headers('x-idempotency-key') idempotencyKey: string,
    @Body() dto: GspCallbackDto,
  ) {
    if (!brandId) {
      throw new BadRequestException('x-brand-id header is required');
    }
    return this.gspService.handleCallback(
      brandId,
      idempotencyKey,
      dto,
      provider,
    );
  }
}
