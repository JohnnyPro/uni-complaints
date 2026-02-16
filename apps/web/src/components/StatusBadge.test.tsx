import { render, screen } from '@testing-library/react';
import { StatusBadge } from './StatusBadge';
import type { ComplaintStatus } from '@/lib/complaint-types';

describe('StatusBadge', () => {
  const statusLabels: Record<ComplaintStatus, string> = {
    open: 'Open',
    in_progress: 'In Progress',
    resolved: 'Resolved',
    closed: 'Closed',
    rejected: 'Rejected',
  };

  it.each(Object.entries(statusLabels))('should render correct label for %s status', (status, label) => {
    render(<StatusBadge status={status as ComplaintStatus} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('should apply terminal status styling for closed', () => {
    const { container } = render(<StatusBadge status="closed" />);
    const badge = container.querySelector('span');
    expect(badge).toHaveClass('bg-slate-100');
  });

  it('should apply terminal status styling for rejected', () => {
    const { container } = render(<StatusBadge status="rejected" />);
    const badge = container.querySelector('span');
    expect(badge).toHaveClass('bg-red-100');
  });
});
