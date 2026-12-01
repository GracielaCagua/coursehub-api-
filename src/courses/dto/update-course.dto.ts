import { PartialType } from '@nestjs/swagger';
import { CreateCourseDto } from './cretae-course.dto';

export class UpdateCourseDto extends PartialType(CreateCourseDto) {}
