import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { WelcomeService } from './welcome.Service';

@ApiTags('Welcome')
@Controller('welcome')
export class WelcomeController {
  constructor(private readonly welcomeService: WelcomeService) {}
  @Get()
  @ApiOperation({ summary: 'Get the welcome message' })
  @ApiOkResponse({
    schema: { example: { message: 'Bienvenido a CourseHub API' } },
  })
  getWelcomme(): { message: string } {
    return this.welcomeService.getMessage();
  }
}
