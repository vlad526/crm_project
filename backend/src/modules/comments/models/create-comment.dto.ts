import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { TransformHelper } from '../../../common/helpers/trim.helper';

export class CreateCommentDto {
  @Transform(TransformHelper.trim)
  @IsString()
  @IsNotEmpty({ message: 'Comment text cannot be empty' })
  @MaxLength(1000)
  text: string;
}