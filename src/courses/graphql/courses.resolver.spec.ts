import { jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { CoursesService } from '../courses.service';
import { CoursesQueryDto } from '../dto/courses-query.dto';
import { CoursesResolver } from './courses.resolver';

type ResolverCourseList = {
  items: Array<{
    id: number;
    title: string;
    level: string;
    isPublished: boolean;
    createdBy: { id: number };
  }>;
  meta: Record<string, unknown>;
};

describe('CoursesResolver', () => {
  it('returns only public course fields using the default list query', async () => {
    const findAll = jest.fn<
      (query: CoursesQueryDto) => Promise<ResolverCourseList>
    >();
    findAll.mockResolvedValue({
      items: [
        {
          id: 7,
          title: 'NestJS Fundamentals',
          level: 'beginner',
          isPublished: true,
          createdBy: { id: 3 },
        },
      ],
      meta: {},
    });
    const moduleRef = await Test.createTestingModule({
      providers: [
        CoursesResolver,
        { provide: CoursesService, useValue: { findAll } },
      ],
    }).compile();
    const resolver = moduleRef.get(CoursesResolver);

    await expect(resolver.findCourses()).resolves.toEqual([
      {
        id: 7,
        title: 'NestJS Fundamentals',
        level: 'beginner',
        isPublished: true,
      },
    ]);
    expect(findAll).toHaveBeenCalledWith(expect.any(CoursesQueryDto));
  });
});
