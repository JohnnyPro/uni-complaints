import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum UserRole {
  student = 'student',
  staff = 'staff',
  complaint_director = 'complaint_director',
  admin = 'admin',
}

export enum AccountStatus {
  pending = 'pending',
  approved = 'approved',
  rejected = 'rejected',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column()
  password: string;

  @Column({ type: 'text', default: UserRole.student })
  role: UserRole;

  @Column({ type: 'text', default: AccountStatus.pending })
  accountStatus: AccountStatus;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ type: 'text', nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  department: string;

  @Column({ type: 'text', nullable: true })
  avatarUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}
