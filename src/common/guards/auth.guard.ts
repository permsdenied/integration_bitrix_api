import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();

        const apiKey = request.headers['x-api-key'];

        if (!apiKey || apiKey !== process.env.API_KEY) {
            throw new HttpException(
                {
                    error: {
                        code: 'UNAUTHORIZED',
                        message: 'Invalid API Key',
                        details: {},
                    },
                },
                HttpStatus.UNAUTHORIZED,
            );
        }

        return true;
    }
}
