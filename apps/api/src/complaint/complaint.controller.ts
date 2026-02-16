import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ComplaintService } from './complaint.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { UpdateComplaintStatusDto } from './dto/update-complaint-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../user/user.entity';
import { StorageService } from '../storage/storage.service';
import { AttachmentMeta, ComplaintStatus } from './complaint.entity';
import { randomUUID } from 'crypto';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per file
const MAX_FILES = 5;

function validateFiles(files: Express.Multer.File[]): void {
  for (const f of files) {
    if (!ALLOWED_MIME.has(f.mimetype)) {
      throw new BadRequestException(
        `File "${f.originalname}" has unsupported type ${f.mimetype}. Allowed: JPEG, PNG, WebP, GIF, PDF`,
      );
    }
    if (f.size > MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File "${f.originalname}" exceeds the 10 MB size limit`,
      );
    }
  }
}

@Controller('complaints')
@UseGuards(JwtAuthGuard)
export class ComplaintController {
  constructor(
    private readonly complaintService: ComplaintService,
    private readonly storageService: StorageService,
  ) {}

  /**
   * POST /complaints
   * Accepts multipart/form-data with optional `files[]` (images/PDFs).
   * Falls back to JSON if no files are sent (handled by FilesInterceptor transparently).
   */
  @Post()
  @UseInterceptors(
    FilesInterceptor('files', MAX_FILES, {
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async create(
    @CurrentUser() user: { id: string; role: UserRole },
    @Body() body: { subject?: string; description?: string },
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    const dto = new CreateComplaintDto();
    dto.subject = body.subject ?? '';
    dto.description = body.description ?? '';

    if (!dto.subject || dto.subject.length < 5) {
      throw new BadRequestException('subject must be at least 5 characters');
    }
    if (!dto.description || dto.description.length < 20) {
      throw new BadRequestException('description must be at least 20 characters');
    }

    if (files && files.length) {
      validateFiles(files);
    }

    const attachmentMetas: AttachmentMeta[] = [];
    for (const f of files ?? []) {
      const ext = f.originalname.split('.').pop() ?? 'bin';
      const key = `complaints/${user.id}/${randomUUID()}.${ext}`;
      const url = await this.storageService.upload(key, f.buffer, f.mimetype);
      attachmentMetas.push({ url, name: f.originalname, type: f.mimetype });
    }

    return this.complaintService.create(user.id, dto, attachmentMetas);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.admin, UserRole.complaint_director)
  findAll() {
    return this.complaintService.findAll();
  }

  // Must be declared before /:id to avoid route collision
  @Get('mine')
  findMine(@CurrentUser() user: { id: string; role: UserRole }) {
    return this.complaintService.findByUser(user.id);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.complaintService.findOne(id, user);
  }

  /**
   * PATCH /complaints/:id/status
   * Accepts multipart/form-data.
   * Body fields: status (string), remark? (string)
   * File field: files[] (optional, only for closed/rejected)
   */
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.admin, UserRole.complaint_director)
  @UseInterceptors(
    FilesInterceptor('files', MAX_FILES, {
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status?: string; remark?: string },
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    const dto = new UpdateComplaintStatusDto();
    const statusValue = body.status as ComplaintStatus;
    if (!Object.values(ComplaintStatus).includes(statusValue)) {
      throw new BadRequestException(`Invalid status: ${body.status}`);
    }
    dto.status = statusValue;

    if (files && files.length) {
      validateFiles(files);
    }

    const actionAttachmentMetas: AttachmentMeta[] = [];
    for (const f of files ?? []) {
      const ext = f.originalname.split('.').pop() ?? 'bin';
      const key = `complaints/${id}/action/${randomUUID()}.${ext}`;
      const url = await this.storageService.upload(key, f.buffer, f.mimetype);
      actionAttachmentMetas.push({ url, name: f.originalname, type: f.mimetype });
    }

    return this.complaintService.updateStatus(
      id,
      dto.status,
      body.remark,
      actionAttachmentMetas,
    );
  }
}
