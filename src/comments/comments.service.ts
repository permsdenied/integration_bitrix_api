import { HttpException, Injectable } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import {
    throwBitrixError,
    throwInternalError,
    throwValidationError,
} from 'src/common/utils/exception.util';
import { normalizeComment } from 'src/common/utils/normalize.util';

@Injectable()
export class CommentsService {
    private webhookUrl: string | undefined;

    constructor(
        private readonly http: HttpService,
        private readonly config: ConfigService,
    ) {
        this.webhookUrl = this.config.get<string>('BITRIX_WEBHOOK_URL');
    }

    async createComment(taskId: number, createCommentDto: CreateCommentDto) {
        const body = {
            TASKID: taskId,
            FIELDS: {
                AUTHOR_ID: createCommentDto.authorId,
                POST_MESSAGE: createCommentDto.comment,
            },
        };

        try {
            const res = await firstValueFrom(
                this.http.post(`${this.webhookUrl}task.commentitem.add`, body),
            );

            if (res.data?.error) throwBitrixError(res.data);

            if (!res.data.result) {
                throwValidationError(
                    `Не удалось создать комментарий для задачи ${taskId}`,
                    res.data,
                );
            }

            const normalized = normalizeComment(res.data.result);
            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async findCommentsByFilter(taskId: number, limit = 10, offset = 0) {
        const body = { TASKID: taskId };

        try {
            const res = await firstValueFrom(
                this.http.post(
                    `${this.webhookUrl}task.commentitem.getlist`,
                    body,
                ),
            );

            if (res.data?.error) throwBitrixError(res.data);

            const comments = res.data.result || [];

            const paginated = comments.slice(offset, offset + limit);

            const normalized = paginated.map(normalizeComment);

            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async update(
        taskId: number,
        commentId: number,
        updateCommentDto: UpdateCommentDto,
    ) {
        const body = {
            "TASKID": taskId,
            "ITEMID": commentId,
            "FIELDS": {
                "POST_MESSAGE": updateCommentDto.comment,
            },
        };

        try {
            const res = await firstValueFrom(
                this.http.post(
                    `${this.webhookUrl}task.commentitem.update`,
                    body,
                ),
            );


            console.log(res);

            if (res.data?.error) throwBitrixError(res.data);

            if (!res.data.result) {
                throwValidationError(
                    `Не удалось обновить комментарий с id ${commentId} для задачи ${taskId}`,
                    res.data,
                );
            }

            const normalized = normalizeComment(res.data.result);
            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async remove(taskId: number, commentId: number) {
        try {
            const check = await firstValueFrom(
                this.http.post(`${this.webhookUrl}task.commentitem.get`, {
                    TASKID: taskId,
                    ITEMID: commentId,
                }),
            );

            if (check.data?.error) throwBitrixError(check.data);

            if (!check.data.result) {
                throwValidationError(
                    `Комментарий с id ${commentId} не найден для задачи ${taskId}`,
                    check.data,
                );
            }

            const res = await firstValueFrom(
                this.http.post(`${this.webhookUrl}task.commentitem.delete`, {
                    TASKID: taskId,
                    ITEMID: commentId,
                }),
            );

            if (res.data?.error) throwBitrixError(res.data);

            const normalized = normalizeComment(res.data.result);

            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }
}
