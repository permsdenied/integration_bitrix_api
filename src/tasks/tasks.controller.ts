import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    ParseIntPipe,
    UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { CreateCommentDto } from '../comments/dto/create-comment.dto';
import { CommentsService } from 'src/comments/comments.service';
import {
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiSecurity,
    ApiTags,
} from '@nestjs/swagger';
import { NormalizedTask } from './dto/normalized-task.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { Throttle } from '@nestjs/throttler';

@ApiTags('tasks')
@ApiSecurity('X-API-Key')
@Controller('tasks')
export class TasksController {
    constructor(
        private readonly tasksService: TasksService,
        private readonly commentService: CommentsService,
    ) {}

    @Post()
    @UseGuards(AuthGuard)
    @Throttle({ default: { limit: 1, ttl: 1000 * 2 } })
    @ApiOkResponse({ type: NormalizedTask })
    @ApiOperation({ summary: 'Создать задачу' })
    create(@Body() createTaskDto: CreateTaskDto) {
        return this.tasksService.create(createTaskDto);
    }

    @Get()
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Получить список задач с фильтрацией' })
    @ApiOkResponse({ type: [NormalizedTask] })
    findAll(@Query() filters: FilterTaskDto) {
        return this.tasksService.findAll(filters);
    }

    @Get(':taskId')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Получить задачу по ID' })
    @ApiParam({ name: 'taskId', type: Number })
    @ApiOkResponse({ type: NormalizedTask })
    findOne(@Param('taskId', ParseIntPipe) taskId: number) {
        return this.tasksService.findOne(taskId);
    }

    @Patch(':taskId')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Обновить задачу' })
    @ApiParam({ name: 'taskId', type: Number })
    update(
        @Param('taskId', ParseIntPipe) taskId: number,
        @Body() updateTaskDto: UpdateTaskDto,
    ) {
        return this.tasksService.update(taskId, updateTaskDto);
    }

    @Delete(':taskId')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Удалить задачу' })
    @ApiParam({ name: 'taskId', type: Number })
    @ApiResponse({ status: 200, description: 'Задача успешно удалена' })
    remove(@Param('taskId', ParseIntPipe) taskId: number) {
        return this.tasksService.remove(taskId);
    }

    @Post(':taskId/comments')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Добавить комментарий к задаче' })
    @ApiParam({ name: 'taskId', type: Number })
    createComment(
        @Param('taskId', ParseIntPipe) taskId: number,
        @Body() createCommentDto: CreateCommentDto,
    ) {
        return this.commentService.createComment(taskId, createCommentDto);
    }

    @Get(':taskId/comments')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Получить комментарии к задаче с пагинацией' })
    @ApiParam({ name: 'taskId', type: Number })
    getCommentsByFilter(
        @Param('taskId', ParseIntPipe) taskId: number,
        @Query('limit') limit?: string,
        @Query('offset') offset?: string,
    ) {
        const parsedLimit = limit ? parseInt(limit, 10) : undefined;
        const parsedOffset = offset ? parseInt(offset, 10) : undefined;

        return this.commentService.findCommentsByFilter(
            taskId,
            parsedLimit,
            parsedOffset,
        );
    }

    // For test

    // @Get('users')
    // getUsers() {
    //     return this.tasksService.getUsers();
    // }
}
