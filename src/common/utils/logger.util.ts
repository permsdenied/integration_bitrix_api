import { createLogger, format, transports } from 'winston';
import * as path from 'path';

// Папка logs должна существовать или создать заранее
export const logger = createLogger({
    level: 'info',
    format: format.combine(
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        format.errors({ stack: true }),
        format.json()
    ),
    transports: [
        new transports.Console({
            format: format.combine(
                format.colorize(),
                format.printf(({ level, message, timestamp }) => `[${timestamp}] ${level}: ${message}`),
            ),
        }),
        new transports.File({
            filename: path.join('logs', 'app.log'),
        }),
        new transports.File({
            filename: path.join('logs', 'error.log'),
            level: 'error',
        }),
    ],
});
