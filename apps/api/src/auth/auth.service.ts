import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { UserRole, AccountStatus } from '../user/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ token: string | null; pending: boolean }> {
    const existing = await this.userService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const role: UserRole = dto.role ?? UserRole.student;

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    await this.userService.create({
      email: dto.email,
      name: dto.name,
      password: hashedPassword,
      role,
      accountStatus: AccountStatus.pending,
    });

    return { token: null, pending: true };
  }

  async login(dto: LoginDto): Promise<string> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.accountStatus === AccountStatus.pending) {
      throw new ForbiddenException(
        'Your account is pending admin approval',
      );
    }

    if (user.accountStatus === AccountStatus.rejected) {
      throw new ForbiddenException(
        'Your account registration has been rejected',
      );
    }

    return this.generateToken(user);
  }

  private generateToken(user: {
    id: string;
    email: string;
    role: UserRole;
  }): string {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }
}
