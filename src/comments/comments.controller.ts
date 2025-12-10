import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseIntPipe,
    Query,
    UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { ApiOperation, ApiParam, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';


@ApiTags('comments')
@ApiSecurity('x-api-key')
@Controller('comments')
export class CommentsController {
    constructor(private readonly commentsService: CommentsService) {}

    @Patch(':taskId/:commentId')
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Обновить комментарий задачи' })
    @ApiParam({ name: 'taskId', type: Number, description: 'ID задачи' })
    @ApiParam({
        name: 'commentId',
        type: Number,
        description: 'ID комментария',
    })
    @ApiResponse({ status: 200, description: 'Комментарий успешно обновлён' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    update(
        @Param('taskId', ParseIntPipe) taskId: number,
        @Param('commentId', ParseIntPipe) commentId: number,
        @Body() updateCommentDto: UpdateCommentDto,
    ) {
        return this.commentsService.update(taskId, commentId, updateCommentDto);
    }

    @Delete(':taskId/:commentId')
    @UseGuards(AuthGuard)
    @UseGuards(AuthGuard)
    @ApiOperation({ summary: 'Удалить комментарий задачи' })
    @ApiParam({ name: 'taskId', type: Number, description: 'ID задачи' })
    @ApiParam({
        name: 'commentId',
        type: Number,
        description: 'ID комментария',
    })
    @ApiResponse({ status: 200, description: 'Комментарий успешно удалён' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    remove(
        @Param('taskId', ParseIntPipe) taskId: number,
        @Param('commentId', ParseIntPipe) commentId: number,
    ) {
        return this.commentsService.remove(taskId, commentId);
    }
}
