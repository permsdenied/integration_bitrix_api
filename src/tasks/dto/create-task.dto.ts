import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsDateString,
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
} from 'class-validator';

export enum TaskPriorities {
    LOW = 'low',
    HIGH = 'high',
}

export class CreateTaskDto {
    @ApiProperty({ example: 'Подготовить ТЗ' })
    @IsString()
    title: string;

    @ApiPropertyOptional({ example: 'Отправить кликенту до пятницы' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({
        example: 123,
        description: 'Id пользователя Bitrix',
    })
    @IsNumber()
    assignee: number;

    @ApiPropertyOptional({
        example: 2,
        description: 'Приоритет задачи в Bitrix (1 - низкий, 2 - высокий)',
    })
    @IsOptional()
    @IsString()
    @IsEnum(TaskPriorities)
    priority?: number;

    @ApiPropertyOptional({ example: '2025-10-01T12:00:00Z' })
    @IsOptional()
    @IsDateString()
    due_at?: string;
}
