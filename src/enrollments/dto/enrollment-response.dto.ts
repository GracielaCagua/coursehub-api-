import { ApiProperty } from '@nestjs/swagger';
import { CourseResponseDto } from '../../courses/dto/course-response.dto';
import { PageMetaResponseDto } from '../../common/dto/page-meta-response.dto';
import { StudentResponseDto } from '../../students/dto/student-response.dto';

export class EnrollmentResponseDto {
  @ApiProperty({ example: 100 })
  id: number;

  @ApiProperty({ type: StudentResponseDto })
  student: StudentResponseDto;

  @ApiProperty({ type: CourseResponseDto })
  course: CourseResponseDto;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}

export class EnrollmentListResponseDto {
  @ApiProperty({ type: [EnrollmentResponseDto] })
  items: EnrollmentResponseDto[];

  @ApiProperty({ type: PageMetaResponseDto })
  meta: PageMetaResponseDto;
}
