import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole, AccountStatus } from './user.entity';

const PUBLIC_SELECT: (keyof User)[] = [
  'id',
  'email',
  'name',
  'role',
  'accountStatus',
  'bio',
  'phone',
  'department',
  'avatarUrl',
  'createdAt',
];

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async count(): Promise<number> {
    return this.userRepo.count();
  }

  async create(data: {
    email: string;
    name: string;
    password: string;
    role?: UserRole;
    accountStatus?: AccountStatus;
  }): Promise<User> {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  async findAll(excludeId: string): Promise<Partial<User>[]> {
    return this.userRepo.find({
      where: { id: Not(excludeId) },
      order: { createdAt: 'DESC' },
      select: PUBLIC_SELECT,
    });
  }

  async findPending(): Promise<Partial<User>[]> {
    return this.userRepo.find({
      where: { accountStatus: AccountStatus.pending },
      order: { createdAt: 'DESC' },
      select: PUBLIC_SELECT,
    });
  }

  async updateAccountStatus(
    id: string,
    status: AccountStatus,
  ): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.accountStatus = status;
    const saved = await this.userRepo.save(user);
    const { password: _, ...result } = saved;
    return result;
  }

  async updateRole(id: string, role: UserRole): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.role = role;
    const saved = await this.userRepo.save(user);
    const { password: _, ...result } = saved;
    return result;
  }

  async updateProfile(
    id: string,
    data: { bio?: string; phone?: string; department?: string },
  ): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (data.bio !== undefined) user.bio = data.bio;
    if (data.phone !== undefined) user.phone = data.phone;
    if (data.department !== undefined) user.department = data.department;
    const saved = await this.userRepo.save(user);
    const { password: _, ...result } = saved;
    return result;
  }

  async updateAvatar(id: string, avatarUrl: string): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.avatarUrl = avatarUrl;
    const saved = await this.userRepo.save(user);
    const { password: _, ...result } = saved;
    return result;
  }

  async findOnePublic(id: string): Promise<Partial<User>> {
    const user = await this.userRepo.findOne({
      where: { id },
      select: PUBLIC_SELECT,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.userRepo.remove(user);
  }

  async createByAdmin(data: {
    email: string;
    name: string;
    password: string;
    role: UserRole;
  }): Promise<Partial<User>> {
    const existing = await this.findByEmail(data.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = this.userRepo.create({
      email: data.email,
      name: data.name,
      password: hashedPassword,
      role: data.role,
      accountStatus: AccountStatus.approved,
    });
    const saved = await this.userRepo.save(user);
    const { password: _, ...result } = saved;
    return result;
  }
}
