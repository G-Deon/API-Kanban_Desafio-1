import { Body, Controller, Post, Get, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';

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
}
