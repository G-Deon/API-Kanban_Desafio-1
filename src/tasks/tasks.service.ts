import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { Model } from 'mongoose';
import { Task } from './schemas/tasks.schema';
import { InjectModel } from '@nestjs/mongoose';
import { CreateTaskDto } from './dto/create-task.dto';
import { isMongoId } from 'class-validator';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    private readonly usersService: UsersService,
  ) {}

  async create(createTaskDto: CreateTaskDto) {
    await this.usersService.findOne(createTaskDto.createdBy);

    if (createTaskDto.participants?.length) {
      const participants = await this.usersService.findByIds(
        createTaskDto.participants,
      );

      if (participants.length !== createTaskDto.participants.length) {
        throw new NotFoundException(
          'Um ou mais participantes não foram encontrados.',
        );
      }
    }

    const startDate = new Date(createTaskDto.startAt);
    const endDate = new Date(createTaskDto.endAt);

    if (startDate > endDate) {
      throw new BadRequestException(
        'A data de término não pode ser anterior à data de início.',
      );
    }

    const createdTask = await this.taskModel.create(createTaskDto);

    return createdTask;
  }

  async findOne(id: string) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const task = await this.taskModel
      .findById(id)
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();
    if (!task) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return task;
  }

  async findAll() {
    return await this.taskModel
      .find()
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();
  }
}
