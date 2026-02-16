import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

export enum ComplaintStatus {
  open = 'open',
  in_progress = 'in_progress',
  resolved = 'resolved',
  closed = 'closed',
  rejected = 'rejected',
}

/** Serialised as JSON string in SQLite */
export interface AttachmentMeta {
  url: string;
  name: string;
  type: string; // MIME type
}

@Entity('complaints')
export class Complaint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', default: ComplaintStatus.open })
  status: ComplaintStatus;

  /** JSON-serialised AttachmentMeta[] — files attached at submission */
  @Column({ type: 'text', nullable: true })
  attachments: string | null;

  /** JSON-serialised AttachmentMeta[] — files attached when closing/rejecting */
  @Column({ type: 'text', nullable: true })
  actionAttachments: string | null;

  /** Optional remark added when closing or rejecting */
  @Column({ type: 'text', nullable: true })
  remark: string | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column()
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
