import { HttpException, HttpStatus } from '@nestjs/common';

export function throwBitrixError(data: any, status = 400) {
    let message = 'Bitrix error';
    if (data.error_description) {
        message = data.error_description.replace(/<[^>]*>/g, '');
    } else if (data.error) {
        message = data.error;
    }

    throw new HttpException(
        {
            error: {
                code: 'BITRIX_ERROR',
                message,
                details: data,
            },
        },
        status,
    );
}

export function throwValidationError(message: string, details?: any) {
    throw new HttpException(
        {
            error: {
                code: 'VALIDATION_ERROR',
                message,
                details,
            },
        },
        HttpStatus.BAD_REQUEST,
    );
}

export function throwInternalError(err: any) {
    throw new HttpException(
        {
            error: {
                code: 'BITRIX_ERROR',
                message: err?.message || 'Внутренняя ошибка сервиса',
                details: err,
            },
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
    );
}
