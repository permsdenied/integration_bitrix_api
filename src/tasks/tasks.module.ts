import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { HttpModule } from '@nestjs/axios';
import { CommentsModule } from 'src/comments/comments.module';

@Module({
    imports: [HttpModule, CommentsModule],
    controllers: [TasksController],
    providers: [TasksService],
})
export class TasksModule {}
