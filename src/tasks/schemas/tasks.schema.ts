import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { TaskStatus } from '../enums/task-status.enum';
import { TaskPriority } from '../enums/task-priority.enum';
import { User } from '../../users/schemas/user.schema';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({
    enum: TaskStatus,
    default: TaskStatus.TO_DO,
  })
  status: TaskStatus;

  @Prop({
    enum: TaskPriority,
    required: true,
  })
  priority: TaskPriority;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  })
  progress: number;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: [mongoose.Schema.Types.ObjectId],
    ref: User.name,
    default: [],
  })
  participants: Types.ObjectId[];

  @Prop({ required: true })
  startAt: Date;

  @Prop({ required: true })
  endAt: Date;

  createdAt: Date;

  updatedAt: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
