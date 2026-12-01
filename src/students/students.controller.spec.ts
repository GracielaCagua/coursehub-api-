import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

describe('StudentsController', () => {
  let controller: StudentsController;
  const studentsService = {
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentsController],
      providers: [{ provide: StudentsService, useValue: studentsService }],
    }).compile();

    controller = module.get<StudentsController>(StudentsController);
  });

  it('delegates student filters to the service', async () => {
    const filters = { career: 'Engineering' };
    studentsService.findAll.mockResolvedValue([]);

    await expect(controller.findAll(filters)).resolves.toEqual([]);
    expect(studentsService.findAll).toHaveBeenCalledWith(filters);
  });
});
