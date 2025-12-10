import { HttpException, Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { FilterTaskDto } from './dto/filter-task.dto';
import { toBitrix } from 'src/common/utils/date.util';
import {
    throwBitrixError,
    throwInternalError,
    throwValidationError,
} from 'src/common/utils/exception.util';
import { normalizeTask } from 'src/common/utils/normalize.util';

@Injectable()
export class TasksService {
    private webhookUrl: string | undefined;

    constructor(
        private readonly http: HttpService,
        private readonly config: ConfigService,
    ) {
        this.webhookUrl = this.config.get<string>('BITRIX_WEBHOOK_URL');
    }

    async create(createTaskDto: CreateTaskDto) {
        let due_at: string | undefined;

        if (createTaskDto.due_at) {
            due_at = toBitrix(createTaskDto.due_at);
        }

        const priorityMap: Record<string, number> = {
            low: 1,
            high: 2,
        };

        const body = {
            fields: {
                TITLE: createTaskDto.title,
                DESCRIPTION: createTaskDto.description,
                RESPONSIBLE_ID: createTaskDto.assignee,
                PRIORITY: createTaskDto.priority
                    ? priorityMap[createTaskDto.priority]
                    : 1,
                DEADLINE: due_at,
                STATUS: 2,
            },
        };

        try {
            const res = await firstValueFrom(
                this.http.post(`${this.webhookUrl}tasks.task.add`, body),
            );

            if (res.data?.error) throwBitrixError(res.data);

            if (!res.data.result) {
                throwValidationError('Не удалось создать задачу', res.data);
            }

            const normalized = normalizeTask(res.data.result);
            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async findAll(filters: FilterTaskDto) {



        const filter: any = {};
        const limit = filters.limit ?? 10;
        const offset = filters.offset ?? 0;

        if (filters.status) filter.status = filters.status;
        if (filters.assignee) filter.assignee = filters.assignee;
        if (filters.created_from)
            filter.created_from = toBitrix(filters.created_from);
        if (filters.created_to)
            filter.created_to = toBitrix(filters.created_to);
        if (filters.due_from) filter.due_from = toBitrix(filters.due_from);
        if (filters.due_to) filter.due_to = toBitrix(filters.due_to);

        const body = {
            order: { ID: 'DESC' },
            filter: {
                ...(filter.created_from && {
                    '>=CREATED_DATE': filter.created_from,
                }),
                ...(filter.created_to && {
                    '<=CREATED_DATE': filter.created_to,
                }),
                ...(filter.due_from && { '>=DEADLINE': filter.due_from }),
                ...(filter.due_to && { '<=DEADLINE': filter.due_to }),
                ...(filter.status && { REAL_STATUS: filter.status }),
                ...(filter.assignee && { RESPONSIBLE_ID: filter.assignee }),
            },
        };



        try {
            const res = await firstValueFrom(
                this.http.post(`${this.webhookUrl}tasks.task.list`, body),
            );

            if (res.data?.error) throwBitrixError(res.data);

            const tasks = res.data.result?.tasks || [];


            const paginated = tasks.slice(offset, offset + limit);

            const normalized = paginated.map(normalizeTask);
            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async findOne(taskId: number) {
        const body = { taskId };

        try {
            const res = await firstValueFrom(
                this.http.post(`${this.webhookUrl}tasks.task.get`, body),
            );

            if (res.data?.error) throwBitrixError(res.data);

            if (!res.data.result) {
                throwValidationError(
                    `Задача с taskId ${taskId} не найдена`,
                    res.data,
                );
            }

            const normalized = normalizeTask(res.data.result);

            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async update(taskId: number, updateTaskDto: UpdateTaskDto) {
        const fields: any = {};

        const statusMap: Record<string, number> = {
            pending: 2,
            in_progress: 3,
            supposedly_completed: 4,
            completed: 5,
            deferred: 6,
        };

        const priorityMap: Record<string, number> = {
            low: 1,
            high: 2,
        };

        if (updateTaskDto.title) fields['TITLE'] = updateTaskDto.title;
        if (updateTaskDto.description)
            fields['DESCRIPTION'] = updateTaskDto.description;
        if (updateTaskDto.status)
            fields['STATUS'] = statusMap[updateTaskDto.status];
        if (updateTaskDto.assignee)
            fields['RESPONSIBLE_ID'] = updateTaskDto.assignee;
        if (updateTaskDto.priority)
            fields['PRIORITY'] = priorityMap[updateTaskDto.priority];
        if (updateTaskDto.due_at)
            fields['DEADLINE'] = toBitrix(updateTaskDto.due_at);

        const body = {
            taskId,
            fields: fields,
        };

        try {
            const res = await firstValueFrom(
                this.http.post(`${this.webhookUrl}tasks.task.update`, body),
            );

            if (res.data?.error) throwBitrixError(res.data);

            if (!res.data.result) {
                throwValidationError(
                    `Не удалось обновить задачу с taskId ${taskId}`,
                    res.data,
                );
            }

            const normalized = normalizeTask(res.data.result);

            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    async remove(taskId: number) {
        const body = { taskId };

        try {
            const taskResponse = await firstValueFrom(
                this.http.post(`${this.webhookUrl}tasks.task.get`, {
                    taskId,
                }),
            );

            if (taskResponse.data?.error) throwBitrixError(taskResponse.data);

            if (!taskResponse.data.result) {
                throwValidationError(
                    `Задача с taskId ${taskId} не найдена`,
                    taskResponse.data,
                );
            }

            const deleteResponse = await firstValueFrom(
                this.http.post(`${this.webhookUrl}tasks.task.delete`, body),
            );

            if (deleteResponse.data?.error)
                throwBitrixError(deleteResponse.data);

            const normalized = normalizeTask(deleteResponse.data.result);

            return normalized;
        } catch (err: any) {
            if (err instanceof HttpException) throw err;

            if (err?.response?.data?.error) {
                throwBitrixError(err.response.data, err.response.status);
            }

            throwInternalError(err);
        }
    }

    // async getUsers(){

    //     const res = await firstValueFrom(this.http.post(`${this.webhookUrl}user.get`));

    //     return res.data.result

    // }
}
