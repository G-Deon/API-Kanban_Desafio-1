import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { Model } from 'mongoose';
import { Task } from './schemas/tasks.schema';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    private readonly usersService: UsersService,
  ) {}
}
