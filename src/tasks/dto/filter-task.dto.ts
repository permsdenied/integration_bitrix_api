import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsNumber, IsOptional } from 'class-validator';

export enum TaskStatus {
    NEW_PENDING = 1, // Ждёт выполнения
    PENDING = 2, // Ждёт выполнения
    IN_PROGRESS = 3, // Выполняется
    SUPPOSEDLY_COMPLETED = 4, // Ждёт контроля
    COMPLETED = 5, // Завершена
    DEFERRED = 6, // Отложена
}

export class FilterTaskDto {
    @ApiPropertyOptional({
        enum: TaskStatus,
        description: 'Фильтр по статусу',
        example: TaskStatus.NEW_PENDING,
    })
    @IsOptional()
    @IsEnum(TaskStatus)
    @Type(() => Number)
    status?: TaskStatus;

    @ApiPropertyOptional({
        description: 'ID исполнителя (RESPONSIBLE_ID в Bitrix)',
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    assignee?: number;

    @ApiPropertyOptional({
        description: 'Дата создания задачи (с)',
        example: '2025-10-01T00:00:00Z',
    })
    @IsOptional()
    @IsDateString()
    created_from?: string;

    @ApiPropertyOptional({
        description: 'Дата создания задачи (до)',
        example: '2025-10-01T00:00:00Z',
    })
    @IsOptional()
    @IsDateString()
    created_to?: string;

    @ApiPropertyOptional({
        description: 'Дедлайн задачи (с)',
        example: '2025-10-01T00:00:00Z',
    })
    @IsOptional()
    @IsDateString()
    due_from?: string;


    @ApiPropertyOptional({
        description: 'Дедлайн задачи (До)',
        example: '2025-10-01T00:00:00Z',
    })
    @IsOptional()
    @IsDateString()
    due_to?: string;

    @ApiPropertyOptional({ description: 'Смещение (offset)', example: 0 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    offset?: number;

    @ApiPropertyOptional({
        description: 'Количество задач (limit)',
        example: 50,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number;
}
