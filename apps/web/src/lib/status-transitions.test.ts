import {
  ACTION_CONFIG,
  getAvailableActions,
  canTransition,
  isTerminalStatus,
} from './status-transitions';
import type { ComplaintStatus } from './complaint-types';

describe('Status Transitions', () => {
  describe('ACTION_CONFIG', () => {
    it('should have all statuses defined', () => {
      const statuses: ComplaintStatus[] = ['open', 'in_progress', 'resolved', 'closed', 'rejected'];
      statuses.forEach((status) => {
        expect(ACTION_CONFIG).toHaveProperty(status);
      });
    });
  });

  describe('Terminal statuses (closed and rejected)', () => {
    it('closed should be terminal with no available actions', () => {
      expect(isTerminalStatus('closed')).toBe(true);
      expect(getAvailableActions('closed')).toHaveLength(0);
    });

    it('rejected should be terminal with no available actions', () => {
      expect(isTerminalStatus('rejected')).toBe(true);
      expect(getAvailableActions('rejected')).toHaveLength(0);
    });

    it('closed should NOT allow transition to any status', () => {
      const targetStatuses: ComplaintStatus[] = ['open', 'in_progress', 'resolved', 'rejected'];
      targetStatuses.forEach((target) => {
        expect(canTransition('closed', target)).toBe(false);
      });
    });

    it('rejected should NOT allow transition to any status', () => {
      const targetStatuses: ComplaintStatus[] = ['open', 'in_progress', 'resolved', 'closed'];
      targetStatuses.forEach((target) => {
        expect(canTransition('rejected', target)).toBe(false);
      });
    });
  });

  describe('Valid transitions', () => {
    it('open should allow in_progress and rejected', () => {
      expect(canTransition('open', 'in_progress')).toBe(true);
      expect(canTransition('open', 'rejected')).toBe(true);
    });

    it('open should NOT allow resolved or closed', () => {
      expect(canTransition('open', 'resolved')).toBe(false);
      expect(canTransition('open', 'closed')).toBe(false);
    });

    it('in_progress should allow resolved and open', () => {
      expect(canTransition('in_progress', 'resolved')).toBe(true);
      expect(canTransition('in_progress', 'open')).toBe(true);
    });

    it('in_progress should NOT allow rejected or closed', () => {
      expect(canTransition('in_progress', 'rejected')).toBe(false);
      expect(canTransition('in_progress', 'closed')).toBe(false);
    });

    it('resolved should allow closed and in_progress', () => {
      expect(canTransition('resolved', 'closed')).toBe(true);
      expect(canTransition('resolved', 'in_progress')).toBe(true);
    });

    it('resolved should NOT allow rejected or open', () => {
      expect(canTransition('resolved', 'rejected')).toBe(false);
      expect(canTransition('resolved', 'open')).toBe(false);
    });
  });

  describe('Action configurations', () => {
    it('rejected action should require panel and be marked as danger', () => {
      const rejectedAction = ACTION_CONFIG.open.rejected;
      expect(rejectedAction?.needsPanel).toBe(true);
      expect(rejectedAction?.danger).toBe(true);
    });

    it('closed action should require panel', () => {
      const closedAction = ACTION_CONFIG.resolved.closed;
      expect(closedAction?.needsPanel).toBe(true);
    });

    it('Start Review action should not require panel', () => {
      const startReviewAction = ACTION_CONFIG.open.in_progress;
      expect(startReviewAction?.needsPanel).toBe(false);
    });
  });

  describe('getAvailableActions', () => {
    it('should return correct actions for open status', () => {
      const actions = getAvailableActions('open');
      expect(actions).toHaveLength(2);
      const targetStatuses = actions.map(([status]) => status);
      expect(targetStatuses).toContain('in_progress');
      expect(targetStatuses).toContain('rejected');
    });

    it('should return correct actions for in_progress status', () => {
      const actions = getAvailableActions('in_progress');
      expect(actions).toHaveLength(2);
      const targetStatuses = actions.map(([status]) => status);
      expect(targetStatuses).toContain('resolved');
      expect(targetStatuses).toContain('open');
    });

    it('should return correct actions for resolved status', () => {
      const actions = getAvailableActions('resolved');
      expect(actions).toHaveLength(2);
      const targetStatuses = actions.map(([status]) => status);
      expect(targetStatuses).toContain('closed');
      expect(targetStatuses).toContain('in_progress');
    });

    it('should return empty array for terminal statuses', () => {
      expect(getAvailableActions('closed')).toHaveLength(0);
      expect(getAvailableActions('rejected')).toHaveLength(0);
    });
  });

  describe('isTerminalStatus', () => {
    it('should return true for closed and rejected', () => {
      expect(isTerminalStatus('closed')).toBe(true);
      expect(isTerminalStatus('rejected')).toBe(true);
    });

    it('should return false for non-terminal statuses', () => {
      expect(isTerminalStatus('open')).toBe(false);
      expect(isTerminalStatus('in_progress')).toBe(false);
      expect(isTerminalStatus('resolved')).toBe(false);
    });
  });
});
