import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/dto/api-error-response.dto';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentIdPipe } from './pipes/student-id.pipe';
import { FilterStudentDto } from './dto/filter-student.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { StudentResponseDto } from './dto/student-response.dto';

@ApiTags('Students')
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a student' })
  @ApiBody({ type: CreateStudentDto })
  @ApiCreatedResponse({ type: StudentResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiConflictResponse({ type: ApiErrorResponseDto })
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  @ApiOperation({ summary: 'List students with optional filters' })
  @ApiQuery({ type: FilterStudentDto })
  @ApiOkResponse({ type: StudentResponseDto, isArray: true })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  findAll(@Query() filters: FilterStudentDto) {
    return this.studentsService.findAll(filters);
  }
  @Get(':id')
  @ApiOperation({ summary: 'Get a student by ID' })
  @ApiParam({ name: 'id', type: Number, example: 12 })
  @ApiOkResponse({ type: StudentResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto })
  findOne(@Param('id', StudentIdPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a student' })
  @ApiParam({ name: 'id', type: Number, example: 12 })
  @ApiBody({ type: UpdateStudentDto })
  @ApiOkResponse({ type: StudentResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto })
  @ApiConflictResponse({ type: ApiErrorResponseDto })
  update(
    @Param('id', StudentIdPipe) id: number,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an active student' })
  @ApiParam({ name: 'id', type: Number, example: 12 })
  @ApiOkResponse({ type: StudentResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto })
  remove(@Param('id', StudentIdPipe) id: number) {
    return this.studentsService.remove(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Change a student active status' })
  @ApiParam({ name: 'id', type: Number, example: 12 })
  @ApiBody({ type: ChangeStatusDto })
  @ApiOkResponse({ type: StudentResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ type: ApiErrorResponseDto })
  changeStatus(
    @Param('id', StudentIdPipe) id: number,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.studentsService.changeStatus(id, dto.isActive);
  }
}
