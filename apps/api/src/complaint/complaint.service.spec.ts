import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ComplaintService } from './complaint.service';
import { Complaint, ComplaintStatus } from './complaint.entity';
import { UserRole } from '../user/user.entity';

const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  role: UserRole.user,
};

function createMockComplaint(overrides: Partial<Complaint> = {}): Complaint {
  return {
    id: 'complaint-1',
    subject: 'Test Complaint',
    description: 'Test description',
    status: ComplaintStatus.open,
    attachments: null,
    actionAttachments: null,
    remark: null,
    createdById: mockUser.id,
    createdBy: mockUser as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('ComplaintService', () => {
  let service: ComplaintService;
  let mockRepo: {
    create: jest.Mock;
    save: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
  };

  beforeEach(async () => {
    mockRepo = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        ComplaintService,
        {
          provide: getRepositoryToken(Complaint),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get(ComplaintService);
  });

  describe('updateStatus - valid transitions', () => {
    it('should allow open -> in_progress', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.open });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockResolvedValue({ ...complaint, status: ComplaintStatus.in_progress });

      const result = await service.updateStatus('complaint-1', ComplaintStatus.in_progress);

      expect(result.status).toBe(ComplaintStatus.in_progress);
    });

    it('should allow open -> rejected', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.open });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockResolvedValue({ ...complaint, status: ComplaintStatus.rejected });

      const result = await service.updateStatus('complaint-1', ComplaintStatus.rejected, 'Not valid');

      expect(result.status).toBe(ComplaintStatus.rejected);
    });

    it('should allow in_progress -> resolved', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.in_progress });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockResolvedValue({ ...complaint, status: ComplaintStatus.resolved });

      const result = await service.updateStatus('complaint-1', ComplaintStatus.resolved);

      expect(result.status).toBe(ComplaintStatus.resolved);
    });

    it('should allow in_progress -> open', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.in_progress });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockResolvedValue({ ...complaint, status: ComplaintStatus.open });

      const result = await service.updateStatus('complaint-1', ComplaintStatus.open);

      expect(result.status).toBe(ComplaintStatus.open);
    });

    it('should allow resolved -> closed', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.resolved });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockResolvedValue({ ...complaint, status: ComplaintStatus.closed });

      const result = await service.updateStatus('complaint-1', ComplaintStatus.closed, 'Closing note');

      expect(result.status).toBe(ComplaintStatus.closed);
    });

    it('should allow resolved -> in_progress', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.resolved });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockResolvedValue({ ...complaint, status: ComplaintStatus.in_progress });

      const result = await service.updateStatus('complaint-1', ComplaintStatus.in_progress);

      expect(result.status).toBe(ComplaintStatus.in_progress);
    });
  });

  describe('updateStatus - terminal states (closed and rejected)', () => {
    it('should NOT allow any transition from closed status', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.closed });
      mockRepo.findOne.mockResolvedValue(complaint);

      // Try all possible target statuses
      const targetStatuses = [
        ComplaintStatus.open,
        ComplaintStatus.in_progress,
        ComplaintStatus.resolved,
        ComplaintStatus.rejected,
      ];

      for (const target of targetStatuses) {
        await expect(service.updateStatus('complaint-1', target)).rejects.toThrow(BadRequestException);
      }
    });

    it('should NOT allow any transition from rejected status', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.rejected });
      mockRepo.findOne.mockResolvedValue(complaint);

      const targetStatuses = [
        ComplaintStatus.open,
        ComplaintStatus.in_progress,
        ComplaintStatus.resolved,
        ComplaintStatus.closed,
      ];

      for (const target of targetStatuses) {
        await expect(service.updateStatus('complaint-1', target)).rejects.toThrow(BadRequestException);
      }
    });

    it('should store remark when transitioning to closed', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.resolved });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockImplementation((c) => Promise.resolve(c));

      await service.updateStatus('complaint-1', ComplaintStatus.closed, 'Final closing remark');

      expect(mockRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: ComplaintStatus.closed,
          remark: 'Final closing remark',
        })
      );
    });

    it('should store remark when transitioning to rejected', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.open });
      mockRepo.findOne.mockResolvedValue(complaint);
      mockRepo.save.mockImplementation((c) => Promise.resolve(c));

      await service.updateStatus('complaint-1', ComplaintStatus.rejected, 'Rejection reason');

      expect(mockRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: ComplaintStatus.rejected,
          remark: 'Rejection reason',
        })
      );
    });
  });

  describe('updateStatus - invalid transitions', () => {
    it('should NOT allow open -> resolved (must go through in_progress)', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.open });
      mockRepo.findOne.mockResolvedValue(complaint);

      await expect(service.updateStatus('complaint-1', ComplaintStatus.resolved)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should NOT allow open -> closed (must go through in_progress and resolved)', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.open });
      mockRepo.findOne.mockResolvedValue(complaint);

      await expect(service.updateStatus('complaint-1', ComplaintStatus.closed)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should NOT allow in_progress -> rejected (can only reject from open)', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.in_progress });
      mockRepo.findOne.mockResolvedValue(complaint);

      await expect(service.updateStatus('complaint-1', ComplaintStatus.rejected)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should NOT allow resolved -> rejected', async () => {
      const complaint = createMockComplaint({ status: ComplaintStatus.resolved });
      mockRepo.findOne.mockResolvedValue(complaint);

      await expect(service.updateStatus('complaint-1', ComplaintStatus.rejected)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('updateStatus - error cases', () => {
    it('should throw NotFoundException for non-existent complaint', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.updateStatus('non-existent', ComplaintStatus.in_progress)).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('findOne - access control', () => {
    it('should allow admin to access any complaint', async () => {
      const complaint = createMockComplaint();
      mockRepo.findOne.mockResolvedValue(complaint);

      const result = await service.findOne('complaint-1', {
        id: 'admin-1',
        role: UserRole.admin,
      });

      expect(result.id).toBe('complaint-1');
    });

    it('should allow complaint_director to access any complaint', async () => {
      const complaint = createMockComplaint();
      mockRepo.findOne.mockResolvedValue(complaint);

      const result = await service.findOne('complaint-1', {
        id: 'director-1',
        role: UserRole.complaint_director,
      });

      expect(result.id).toBe('complaint-1');
    });

    it('should allow user to access their own complaint', async () => {
      const complaint = createMockComplaint({ createdById: 'user-123' });
      mockRepo.findOne.mockResolvedValue(complaint);

      const result = await service.findOne('complaint-1', {
        id: 'user-123',
        role: UserRole.user,
      });

      expect(result.id).toBe('complaint-1');
    });

    it('should throw ForbiddenException when user tries to access another users complaint', async () => {
      const complaint = createMockComplaint({ createdById: 'other-user' });
      mockRepo.findOne.mockResolvedValue(complaint);

      await expect(
        service.findOne('complaint-1', {
          id: 'user-123',
          role: UserRole.user,
        })
      ).rejects.toThrow('Cannot access this complaint');
    });
  });
});
