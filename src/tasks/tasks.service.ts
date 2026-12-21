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

  private async validateParticipants(ids: string[]) {
    if (!ids.length) {
      return;
    }

    const participants = await this.usersService.findByIds(ids);

    if (participants.length !== ids.length) {
      throw new NotFoundException(
        'Um ou mais participantes não foram encontrados.',
      );
    }
  }

  private validateId(id: string): void {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }
  }

  private validateDates(startAt: Date, endAt: Date): void {
    if (startAt > endAt) {
      throw new BadRequestException(
        'A data de término não pode ser anterior à data de início.',
      );
    }
  }

  async create(dto: CreateTaskDto) {
    await this.usersService.findOne(dto.createdBy);

    await this.validateParticipants(dto.participants ?? []);

    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    this.validateDates(startAt, endAt);

    const createdTask = await this.taskModel.create(dto);

    return createdTask;
  }

  async findOne(id: string) {
    this.validateId(id);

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

  async update(id: string, dto: UpdateTaskDto) {
    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Não é possível atualizar sem fornecer dados.',
      );
    }

    const task = await this.findOne(id);
    const startAt = new Date(dto.startAt ?? task.startAt);
    const endAt = new Date(dto.endAt ?? task.endAt);

    this.validateDates(startAt, endAt);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(id, dto, {
        runValidators: true,
        returnDocument: 'after',
      })
      .exec();

    if (!updatedTask) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updatedTask;
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto) {
    this.validateId(id);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { status: dto.status },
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

  async updateProgress(id: string, dto: UpdateTaskProgressDto) {
    this.validateId(id);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { progress: dto.progress },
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

  async updateParticipants(id: string, dto: TaskParticipantsDto) {
    this.validateId(id);

    await this.validateParticipants(dto.participants);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        { participants: dto.participants },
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

  async addParticipants(id: string, dto: TaskParticipantsDto) {
    this.validateId(id);

    await this.validateParticipants(dto.participants);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        {
          $addToSet: {
            participants: {
              $each: dto.participants,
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

  async removeParticipants(id: string, dto: TaskParticipantsDto) {
    this.validateId(id);

    const updatedTask = await this.taskModel
      .findByIdAndUpdate(
        id,
        {
          $pull: {
            participants: {
              $in: dto.participants,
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
    this.validateId(id);

    const task = await this.taskModel.findByIdAndDelete(id).exec();

    if (!task) {
      throw new NotFoundException('Tarefa não encontrada.');
    }
  }
}
