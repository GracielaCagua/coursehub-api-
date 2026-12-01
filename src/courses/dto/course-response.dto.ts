import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PageMetaResponseDto } from '../../common/dto/page-meta-response.dto';

export class CourseCreatorResponseDto {
  @ApiProperty({ example: 7 })
  id: number;
}

export class CourseResponseDto {
  @ApiProperty({ example: 42 })
  id: number;

  @ApiProperty({ example: 'NestJS Fundamentals' })
  title: string;

  @ApiProperty({ example: 'beginner' })
  level: string;

  @ApiProperty({ example: true })
  isPublished: boolean;

  @ApiPropertyOptional({ type: CourseCreatorResponseDto, nullable: true })
  createdBy?: CourseCreatorResponseDto | null;
}

export class CoursePageMetaResponseDto extends PageMetaResponseDto {
  @ApiProperty({ example: 2, nullable: true })
  nextPage: number | null;

  @ApiProperty({ example: 1, nullable: true })
  previousPage: number | null;
}

export class CourseListResponseDto {
  @ApiProperty({ type: [CourseResponseDto] })
  items: CourseResponseDto[];

  @ApiProperty({ type: CoursePageMetaResponseDto })
  meta: CoursePageMetaResponseDto;
}
