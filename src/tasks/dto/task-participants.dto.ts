import { ArrayUnique, IsArray, IsMongoId } from 'class-validator';

export class TaskParticipantsDto {
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  participants: string[];
}
