import { plainToInstance } from 'class-transformer';
import { FilterStudentDto } from './filter-student.dto';

describe('FilterStudentDto', () => {
  it('preserves false when parsing the isActive query parameter', () => {
    const filters = plainToInstance(FilterStudentDto, { isActive: 'false' });

    expect(filters.isActive).toBe(false);
  });

  it('parses true when the isActive query parameter is true', () => {
    const filters = plainToInstance(FilterStudentDto, { isActive: 'true' });

    expect(filters.isActive).toBe(true);
  });
});
