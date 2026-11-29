import { ApiProperty } from '@nestjs/swagger';

export class StudentResponseDto {
  @ApiProperty({ example: 12 })
  id: number;

  @ApiProperty({ example: 'Ana García' })
  name: string;

  @ApiProperty({ example: 'ana@example.test' })
  email: string;

  @ApiProperty({ example: 20 })
  age: number;

  @ApiProperty({ example: 'Computer Science' })
  career: string;

  @ApiProperty({ example: 3 })
  semester: number;

  @ApiProperty({ example: true })
  isActive: boolean;
}
