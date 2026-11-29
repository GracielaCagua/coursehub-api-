import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../users/user-role.enum';

export class AuthUserResponseDto {
  @ApiProperty({ example: 7 })
  id: number;

  @ApiProperty({ example: 'teacher@example.test' })
  email: string;

  @ApiProperty({
    enum: UserRole,
    enumName: 'UserRole',
    example: UserRole.TEACHER,
  })
  role: UserRole;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}

export class AuthIdentityResponseDto {
  @ApiProperty({ example: 7 })
  id: number;

  @ApiProperty({ example: 'teacher@example.test' })
  email: string;

  @ApiProperty({
    enum: UserRole,
    enumName: 'UserRole',
    example: UserRole.TEACHER,
  })
  role: UserRole;
}

export class LoginResponseDto {
  @ApiProperty({
    description: 'JWT Bearer token; use it in the Authorization header.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;
}
