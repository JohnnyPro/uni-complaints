import type { ComplaintStatus } from './complaint-types';

export interface ActionConfig {
  label: string;
  needsPanel: boolean;
  danger?: boolean;
}

export const ACTION_CONFIG: Record<ComplaintStatus, Partial<Record<ComplaintStatus, ActionConfig>>> = {
  open: {
    in_progress: { label: 'Start Review', needsPanel: false },
    rejected: { label: 'Reject', needsPanel: true, danger: true },
  },
  in_progress: {
    resolved: { label: 'Mark Resolved', needsPanel: false },
    open: { label: 'Reopen', needsPanel: false },
  },
  resolved: {
    closed: { label: 'Close', needsPanel: true },
    in_progress: { label: 'Reopen', needsPanel: false },
  },
  closed: {},
  rejected: {},
};

export function getAvailableActions(status: ComplaintStatus): [ComplaintStatus, ActionConfig][] {
  return Object.entries(ACTION_CONFIG[status] ?? {}) as [ComplaintStatus, ActionConfig][];
}

export function canTransition(from: ComplaintStatus, to: ComplaintStatus): boolean {
  return Object.keys(ACTION_CONFIG[from] ?? {}).includes(to);
}

export function isTerminalStatus(status: ComplaintStatus): boolean {
  return Object.keys(ACTION_CONFIG[status] ?? {}).length === 0;
}
