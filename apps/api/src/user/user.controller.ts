import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, AccountStatus } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.admin)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll(@CurrentUser() admin: { id: string }) {
    return this.userService.findAll(admin.id);
  }

  @Get('pending')
  findPending() {
    return this.userService.findPending();
  }

  @Post()
  createUser(@Body() dto: CreateUserDto) {
    return this.userService.createByAdmin(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOnePublic(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(id);
  }

  @Patch(':id/approve')
  approve(@Param('id') id: string) {
    return this.userService.updateAccountStatus(id, AccountStatus.approved);
  }

  @Patch(':id/reject')
  reject(@Param('id') id: string) {
    return this.userService.updateAccountStatus(id, AccountStatus.rejected);
  }

  @Patch(':id/role')
  updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.userService.updateRole(id, dto.role);
  }
}
