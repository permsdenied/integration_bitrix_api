import { Injectable, HttpException, HttpStatus, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerLimitDetail } from '@nestjs/throttler';

@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  protected async throwThrottlingException(
    context: ExecutionContext,
    throttlerLimitDetail: ThrottlerLimitDetail,
  ): Promise<void> {
    throw new HttpException(
      {
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Превышено количество запросов. Попробуйте позже.',
          details: {},
        },
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
