import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.util';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        const { method, originalUrl, body, query, params } = req;
        const start = Date.now();

        res.on('finish', () => {
            const duration = Date.now() - start;
            const logData = {
                method,
                url: originalUrl,
                status: res.statusCode,
                duration: `${duration}ms`,
                body,
                query,
                params,
            };

            if (res.statusCode >= 400) {
                logger.error('HTTP Error', logData);
            } else {
                logger.info('HTTP Request', logData);
            }
        });

        next();
    }
}
