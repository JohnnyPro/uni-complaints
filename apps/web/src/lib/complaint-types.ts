export type ComplaintStatus =
  | 'open'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'rejected';

export interface AttachmentMeta {
  url: string;
  name: string;
  type: string; // MIME type
}

export interface Complaint {
  id: string;
  subject: string;
  description: string;
  status: ComplaintStatus;
  attachments: AttachmentMeta[];
  actionAttachments: AttachmentMeta[];
  remark: string | null;
  createdById: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}
