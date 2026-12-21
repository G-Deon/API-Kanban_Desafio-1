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
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { TaskParticipantsDto } from './dto/task-participants.dto';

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

    const startAt = new Date(createTaskDto.startAt);
    const endAt = new Date(createTaskDto.endAt);

    if (startAt > endAt) {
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

  async update(id: string, updateTaskDto: UpdateTaskDto) {
    if (!updateTaskDto || Object.keys(updateTaskDto).length === 0) {
      throw new BadRequestException(
        'Não é possível atualizar sem fornecer dados.',
      );
    }

    const task = await this.findOne(id);
    const startAt = new Date(updateTaskDto.startAt ?? task.startAt);
    const endAt = new Date(updateTaskDto.endAt ?? task.endAt);

    if (startAt > endAt) {
      throw new BadRequestException(
        'A data de término não pode ser anterior à data de início.',
      );
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(id, updateTaskDto, {
        runValidators: true,
        returnDocument: 'after',
      })
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async updateStatus(id: string, updateTaskStatusDto: UpdateTaskStatusDto) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { status: updateTaskStatusDto.status },
        {
          runValidators: true,
          returnDocument: 'after',
        },
      )
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async updateProgress(
    id: string,
    updateTaskProgressDto: UpdateTaskProgressDto,
  ) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { progress: updateTaskProgressDto.progress },
        {
          runValidators: true,
          returnDocument: 'after',
        },
      )
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async updateParticipants(
    id: string,
    updateTaskPartipantsDto: TaskParticipantsDto,
  ) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    if (updateTaskPartipantsDto.participants.length) {
      const participants = await this.usersService.findByIds(
        updateTaskPartipantsDto.participants,
      );

      if (participants.length !== updateTaskPartipantsDto.participants.length) {
        throw new NotFoundException(
          'Um ou mais participantes não foram encontrados.',
        );
      }
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { participants: updateTaskPartipantsDto.participants },
        {
          runValidators: true,
          returnDocument: 'after',
        },
      )
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async addParticipants(
    id: string,
    updateTaskPartipantsDto: TaskParticipantsDto,
  ) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    if (updateTaskPartipantsDto.participants.length) {
      const participants = await this.usersService.findByIds(
        updateTaskPartipantsDto.participants,
      );

      if (participants.length !== updateTaskPartipantsDto.participants.length) {
        throw new NotFoundException(
          'Um ou mais participantes não foram encontrados.',
        );
      }
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        {
          $addToSet: {
            participants: {
              $each: updateTaskPartipantsDto.participants,
            },
          },
        },
        {
          runValidators: true,
          returnDocument: 'after',
        },
      )
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async removeParticipants(
    id: string,
    updateTaskPartipantsDto: TaskParticipantsDto,
  ) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        {
          $pull: {
            participants: {
              $in: updateTaskPartipantsDto.participants,
            },
          },
        },
        {
          runValidators: true,
          returnDocument: 'after',
        },
      )
      .populate('createdBy', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async remove(id: string) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const task = await this.taskModel.findByIdAndDelete(id).exec();

    if (!task) {
      throw new NotFoundException('Tarefa não encontrada.');
    }
  }
}
