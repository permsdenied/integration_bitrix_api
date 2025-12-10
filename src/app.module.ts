import { MiddlewareConsumer, Module } from '@nestjs/common';
import { TasksModule } from './tasks/tasks.module';
import { ConfigModule } from '@nestjs/config';
import { CommentsModule } from './comments/comments.module';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { RateLimitGuard } from './common/guards/rate_limit.guard';
import { HttpModule } from '@nestjs/axios';
import axiosRetry from 'axios-retry';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        ThrottlerModule.forRoot([
            {
                ttl: 1000 * 10,
                limit: 10,
            },
        ]),
        HttpModule.registerAsync({
            useFactory: () => {
                const axiosConfig = {
                    timeout: 5000,
                };

 
                const instance = require('axios').create(axiosConfig);
                axiosRetry(instance, {
                    retries: 3,
                    retryDelay: (retryCount) => retryCount * 1000, 
                    retryCondition: (error: any) => {
                        return error.response?.status >= 500; 
                    },
                });

                return {
                    ...axiosConfig,
                    axiosInstance: instance,
                };
            },
        }),

        TasksModule,

        CommentsModule,
    ],
    controllers: [],
    providers: [
        {
            provide: APP_GUARD,
            useClass: RateLimitGuard,
        },
    ],
})
export class AppModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(LoggingMiddleware).forRoutes('*');
    }
}
