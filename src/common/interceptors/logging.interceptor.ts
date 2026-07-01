import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';
import { CORRELATION_ID_HEADER } from '../middleware/correlation-id.middleware';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: { userId: string; brandId: string } }>();
    const { method, url } = req;
    const correlationId = req.header(CORRELATION_ID_HEADER) ?? '-';
    const brandId = req.user?.brandId ?? req.header('x-brand-id') ?? '-';
    const start = Date.now();

    this.logger.log(
      `--> ${method} ${url} correlationId=${correlationId} brandId=${brandId}`,
    );

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - start;
        this.logger.log(
          `<-- ${method} ${url} ${ms}ms correlationId=${correlationId}`,
        );
      }),
    );
  }
}
