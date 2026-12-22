import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model, mongo } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { isMongoId } from 'class-validator';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  private handleDuplicateError(error: unknown): never {
    if (error instanceof mongo.MongoServerError && error.code === 11000) {
      throw new ConflictException('Este e-mail já está em uso.');
    }

    throw error;
  }

  async create(dto: CreateUserDto) {
    const existingUser = await this.userModel
      .findOne({ email: dto.email })
      .exec();

    if (existingUser) {
      throw new ConflictException('Este e-mail já está em uso.');
    }

    try {
      const createdUser = await this.userModel.create(dto);

      return createdUser;
    } catch (error) {
      this.handleDuplicateError(error);
    }
  }

  async findAll() {
    return await this.userModel.find().exec();
  }

  async findOne(id: string) {
    if (!isMongoId(id)) {
      throw new BadRequestException('ID inválido.');
    }

    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return user;
  }

  async findByIds(ids: string[]) {
    return this.userModel
      .find({
        _id: { $in: ids },
      })
      .exec();
  }

  async update(id: string, dto: UpdateUserDto) {
    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Não é possível atualizar sem fornecer dados.',
      );
    }

    await this.findOne(id);

    if (dto.email) {
      const existingUser = await this.userModel
        .findOne({
          email: dto.email,
          _id: { $ne: id },
        })
        .exec();

      if (existingUser) {
        throw new ConflictException('Possui outro usuário com esse e-mail.');
      }
    }

    try {
      const updatedUser = await this.userModel
        .findByIdAndUpdate(id, dto, {
          runValidators: true,
          returnDocument: 'after',
        })
        .exec();

      if (!updatedUser) {
        throw new NotFoundException('Usuário não encontrado.');
      }

      return updatedUser;
    } catch (error) {
      this.handleDuplicateError(error);
    }
  }
}
