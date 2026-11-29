import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  // Normaliza: "  ANA@EXAMPLE.COM " -> "ana@example.com"
  @ApiProperty({ example: 'ana@example.test' })
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail()
  email: string;

  @ApiProperty({
    minLength: 8,
    maxLength: 72,
    example: 'practice-password',
    writeOnly: true,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt solo usa los primeros 72 bytes
  password: string;
}
