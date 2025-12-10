import { NormalizedTask, NormalizedComment, TaskStatus, TaskPriorities } from '../../tasks/dto/normalized-task.dto';

const STATUS_MAP: Record<number, TaskStatus> = {
    2: TaskStatus.PENDING,
    3: TaskStatus.IN_PROGRESS,
    4: TaskStatus.SUPPOSEDLY_COMPLETED,
    5: TaskStatus.COMPLETED,
    6: TaskStatus.DEFERRED,
};

const PRIORITY_MAP: Record<number, TaskPriorities> = {
    1: TaskPriorities.LOW, 
    2: TaskPriorities.HIGH, 
};

function mapStatus(status: number): TaskStatus {

    return STATUS_MAP[status] || TaskStatus.DEFERRED;
}

function mapPriority(bitrixPriority: number): TaskPriorities {
    return PRIORITY_MAP[bitrixPriority] || TaskPriorities.LOW;
}

export function normalizeTask(task: any): NormalizedTask {


    const t = task.task || task;

    return {
        id: t.id,
        title: t.title,
        description: t.description,
        assignee: t.responsibleId,
        status: t.id ? mapStatus(t.status) : undefined,
        priority: t.id ? mapPriority(t.priority) : undefined,
        created_at: t.createdDate,
        updated_at: t.changedDate,
        due_at: t.deadline,
        raw: task,
    };
}

export function normalizeComment(comment: any): NormalizedComment {

    const c = comment.comment || comment.item || comment;


    return {
        taskId: comment.ID,
        authorId: comment.AUTHOR_ID,
        message: comment.POST_MESSAGE,
        raw: comment,
    };
}
