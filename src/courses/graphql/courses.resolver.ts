import { Query, Resolver } from '@nestjs/graphql';
import { CoursesService } from '../courses.service';
import { CoursesQueryDto } from '../dto/courses-query.dto';
import { CourseGraphqlType } from './course-graphql.type';

@Resolver(() => CourseGraphqlType)
export class CoursesResolver {
  constructor(private readonly coursesService: CoursesService) {}

  @Query(() => [CourseGraphqlType], { name: 'courses' })
  async findCourses(): Promise<CourseGraphqlType[]> {
    const { items } = await this.coursesService.findAll(new CoursesQueryDto());
    return items.map(({ id, title, level, isPublished }) => ({
      id,
      title,
      level,
      isPublished,
    }));
  }
}
