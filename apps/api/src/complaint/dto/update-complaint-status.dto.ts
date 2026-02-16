import { IsEnum } from 'class-validator';
import { ComplaintStatus } from '../complaint.entity';

export class UpdateComplaintStatusDto {
  @IsEnum(ComplaintStatus)
  status: ComplaintStatus;
}
