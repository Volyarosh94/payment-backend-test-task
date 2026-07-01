import {
  Controller,
  Post,
  Body,
  Headers,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { GspService } from './gsp.service';
import { GspCallbackDto } from './dto/gsp-callback.dto';

@Controller('webhooks')
export class GspController {
  constructor(private readonly gspService: GspService) {}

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
