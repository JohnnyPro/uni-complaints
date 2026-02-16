import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Complaint, ComplaintStatus, AttachmentMeta } from './complaint.entity';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { UserRole } from '../user/user.entity';

/** Statuses reachable from each state via the normal workflow */
const VALID_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  [ComplaintStatus.open]: [ComplaintStatus.in_progress, ComplaintStatus.rejected],
  [ComplaintStatus.in_progress]: [ComplaintStatus.resolved, ComplaintStatus.open],
  [ComplaintStatus.resolved]: [ComplaintStatus.closed, ComplaintStatus.in_progress],
  [ComplaintStatus.closed]: [],
  [ComplaintStatus.rejected]: [],
};

/** Statuses that require a remark+action-attachments panel (optional but allowed) */
const TERMINAL_ACTIONS = new Set([ComplaintStatus.closed, ComplaintStatus.rejected]);

const FIND_OPTIONS = {
  relations: { createdBy: true },
  select: {
    createdBy: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
} as const;

function parseAttachments(raw: string | null): AttachmentMeta[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw) as AttachmentMeta[];
  } catch {
    return [];
  }
}

function serializeAttachments(list: AttachmentMeta[]): string {
  return JSON.stringify(list);
}

/** Shape returned to clients — parsed JSON fields instead of raw strings */
export type ComplaintDto = Omit<Complaint, 'attachments' | 'actionAttachments'> & {
  attachments: AttachmentMeta[];
  actionAttachments: AttachmentMeta[];
};

function toDto(c: Complaint): ComplaintDto {
  return {
    ...c,
    attachments: parseAttachments(c.attachments),
    actionAttachments: parseAttachments(c.actionAttachments),
  };
}

@Injectable()
export class ComplaintService {
  constructor(
    @InjectRepository(Complaint)
    private readonly complaintRepo: Repository<Complaint>,
  ) {}

  async create(
    userId: string,
    dto: CreateComplaintDto,
    attachmentMetas: AttachmentMeta[] = [],
  ): Promise<ComplaintDto> {
    const complaint = this.complaintRepo.create({
      subject: dto.subject,
      description: dto.description,
      createdById: userId,
      status: ComplaintStatus.open,
      attachments: attachmentMetas.length ? serializeAttachments(attachmentMetas) : null,
    });
    const saved = await this.complaintRepo.save(complaint);
    const full = await this.complaintRepo.findOne({
      where: { id: saved.id },
      ...FIND_OPTIONS,
    });
    return toDto(full!);
  }

  async findAll(): Promise<ComplaintDto[]> {
    const list = await this.complaintRepo.find({
      order: { createdAt: 'DESC' },
      ...FIND_OPTIONS,
    });
    return list.map(toDto);
  }

  async findByUser(userId: string): Promise<ComplaintDto[]> {
    const list = await this.complaintRepo.find({
      where: { createdById: userId },
      order: { createdAt: 'DESC' },
      ...FIND_OPTIONS,
    });
    return list.map(toDto);
  }

  async findOne(
    id: string,
    requestingUser: { id: string; role: UserRole },
  ): Promise<ComplaintDto> {
    const complaint = await this.complaintRepo.findOne({
      where: { id },
      ...FIND_OPTIONS,
    });
    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }
    if (
      requestingUser.role !== UserRole.admin &&
      requestingUser.role !== UserRole.complaint_director &&
      complaint.createdById !== requestingUser.id
    ) {
      throw new ForbiddenException('Cannot access this complaint');
    }
    return toDto(complaint);
  }

  async updateStatus(
    id: string,
    status: ComplaintStatus,
    remark?: string,
    actionAttachmentMetas: AttachmentMeta[] = [],
  ): Promise<ComplaintDto> {
    const complaint = await this.complaintRepo.findOne({
      where: { id },
      ...FIND_OPTIONS,
    });
    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    const allowed = VALID_TRANSITIONS[complaint.status];
    if (!allowed.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from '${complaint.status}' to '${status}'. Allowed: ${allowed.join(', ')}`,
      );
    }

    complaint.status = status;

    if (TERMINAL_ACTIONS.has(status)) {
      if (remark !== undefined) complaint.remark = remark || null;
      if (actionAttachmentMetas.length) {
        complaint.actionAttachments = serializeAttachments(actionAttachmentMetas);
      }
    }

    const saved = await this.complaintRepo.save(complaint);
    const full = await this.complaintRepo.findOne({
      where: { id: saved.id },
      ...FIND_OPTIONS,
    });
    return toDto(full!);
  }
}
