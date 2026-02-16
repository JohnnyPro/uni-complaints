import { IsString, MinLength } from 'class-validator';

export class CreateComplaintDto {
  @IsString()
  @MinLength(5)
  subject: string;

  @IsString()
  @MinLength(20)
  description: string;
}
