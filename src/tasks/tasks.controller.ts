import {
  Body,
  Controller,
  Post,
  Get,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly taskService: TasksService) {}

  @Post()
  async create(@Body() createTaskDto: CreateTaskDto) {
    const task = await this.taskService.create(createTaskDto);
    return task;
  }

  @Get('/:id')
  async findOne(@Param('id') id: string) {
    return this.taskService.findOne(id);
  }

  @Get()
  async findAll() {
    return this.taskService.findAll();
  }

  @Patch('/:id')
  async update(@Param('id') id: string, @Body() body: UpdateTaskDto) {
    return await this.taskService.update(id, body);
  }

  @Patch('/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTaskStatusDto,
  ) {
    return await this.taskService.updateStatus(id, dto);
  }

  @Patch('/:id/progress')
  async updateProgress(
    @Param('id') id: string,
    @Body() dto: UpdateTaskProgressDto,
  ) {
    return await this.taskService.updateProgress(id, dto);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    return this.taskService.remove(id);
  }
}
