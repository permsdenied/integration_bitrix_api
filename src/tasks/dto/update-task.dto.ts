import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export enum TaskStatus {
    PENDING = 'pending',                 // Ждёт выполнения
    IN_PROGRESS = 'in_progress',         // Выполняется
    SUPPOSEDLY_COMPLETED = 'supposedly_completed', // Ждёт контроля
    COMPLETED = 'completed',             // Завершена
    DEFERRED = 'deferred',               // Отложена
}

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
    @ApiPropertyOptional({
        enum: TaskStatus,
        description: 'Статус задачи',
        example: TaskStatus.IN_PROGRESS,
    })
    @IsOptional()
    @IsEnum(TaskStatus)
    status?: TaskStatus;
}
