import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEnrollmentDto {
  @ApiProperty({ minimum: 1, example: 12 })
  @IsInt()
  @Min(1)
  studentId: number;

  @ApiProperty({ minimum: 1, example: 42 })
  @IsInt()
  @Min(1)
  courseId: number;
}
