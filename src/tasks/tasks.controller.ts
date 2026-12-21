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
import { TaskParticipantsDto } from './dto/task-participants.dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly taskService: TasksService) {}

  @Post()
  async create(@Body() createTaskDto: CreateTaskDto) {
    const task = await this.taskService.create(createTaskDto);
    return task;
  }

  @Post('/:id/participants')
  @HttpCode(HttpStatus.OK)
  async addParticipants(
    @Param('id') id: string,
    @Body() dto: TaskParticipantsDto,
  ) {
    return await this.taskService.addParticipants(id, dto);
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

  @Patch('/:id/participants')
  async updateParticipants(
    @Param('id') id: string,
    @Body() dto: TaskParticipantsDto,
  ) {
    return await this.taskService.updateParticipants(id, dto);
  }

  @Delete('/:id/participants')
  @HttpCode(HttpStatus.OK)
  async removeParticipants(
    @Param('id') id: string,
    @Body() dto: TaskParticipantsDto,
  ) {
    return this.taskService.removeParticipants(id, dto);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    return this.taskService.remove(id);
  }
}
