import { ApiProperty } from '@nestjs/swagger';

export enum TaskStatus {
    NEW_PENDING = 1,           // Ждёт выполнения
    PENDING = 2,               // Ждёт выполнения
    IN_PROGRESS = 3,           // Выполняется
    SUPPOSEDLY_COMPLETED = 4,  // Ждёт контроля
    COMPLETED = 5,             // Завершена
    DEFERRED = 6,              // Отложена
}

export enum TaskPriorities {
    LOW = 1,
    HIGH = 2,
}

export class NormalizedTask {
    @ApiProperty({ example: 123 })
    id: number;

    @ApiProperty({ example: 'Подготовить ТЗ' })
    title: string;

    @ApiProperty({ example: 'Отправить клиенту до пятницы', required: false })
    description?: string;

    @ApiProperty({ example: 456, required: false })
    assignee?: number;

    @ApiProperty({ enum: TaskStatus, example: TaskStatus.IN_PROGRESS, required: false })
    status: TaskStatus | undefined;

    @ApiProperty({ enum: TaskPriorities, example: TaskPriorities.HIGH, required: false })
    priority: TaskPriorities | undefined;

    @ApiProperty({ example: '2025-10-01T10:00:00Z', required: false })
    created_at?: string;

    @ApiProperty({ example: '2025-10-01T12:00:00Z', required: false })
    updated_at?: string;

    @ApiProperty({ example: '2025-10-05T18:00:00Z', required: false })
    due_at?: string;

    @ApiProperty({ example: null, required: false })
    closed_at?: string;

    @ApiProperty({ example: {}, required: false })
    raw?: any;
}

export class NormalizedComment {
    @ApiProperty({ example: 123 })
    taskId: number;

    @ApiProperty({ example: 456, required: false })
    authorId?: number;

    @ApiProperty({ example: 'Комментарий к задаче' })
    message: string;

    @ApiProperty({ example: {}, required: false })
    raw?: any;
}
