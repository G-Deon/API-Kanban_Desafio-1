import { IsInt, Max, Min } from 'class-validator';

export class UpdateTaskProgressDto {
  @IsInt()
  @Max(100)
  @Min(0)
  progress: number;
}
