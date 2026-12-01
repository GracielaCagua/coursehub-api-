import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { StudentsService } from './students.service';
import { Student } from './entities/student.entity';

describe('StudentsService', () => {
  let service: StudentsService;
  const studentsRepository = {
    find: jest.fn<() => Promise<Student[]>>(),
  };

  const students: Student[] = [
    {
      id: 1,
      name: 'Active student',
      email: 'active@example.test',
      age: 20,
      career: 'Engineering',
      semester: 2,
      isActive: true,
      enrollments: [],
    },
    {
      id: 2,
      name: 'Inactive student',
      email: 'inactive@example.test',
      age: 21,
      career: 'Engineering',
      semester: 3,
      isActive: false,
      enrollments: [],
    },
  ];

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentsService,
        {
          provide: getRepositoryToken(Student),
          useValue: studentsRepository,
        },
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });

  it('filters students by active status', async () => {
    studentsRepository.find.mockResolvedValue(students);

    await expect(service.findAll({ isActive: true })).resolves.toEqual([
      students[0],
    ]);
    expect(studentsRepository.find).toHaveBeenCalledWith();
  });
});
