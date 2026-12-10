// Due-date color states (M8 due-tint). No new field: everything is derived from task.dueDate.

const DAY = 24 * 60 * 60 * 1000;

export const DUE_STYLES = {
  safe: { card: 'bg-due-safe/10', pill: 'bg-due-safe/15 text-due-safe' },
  warning: { card: 'bg-due-warning/15', pill: 'bg-due-warning/20 text-due-warning' },
  overdue: { card: 'bg-due-overdue/10', pill: 'bg-due-overdue/15 text-due-overdue' },
  neutral: { card: 'bg-surface-card', pill: 'bg-due-neutral/15 text-due-neutral' },
};

// Returns { state, label } for a task.
export function getDueState(task) {
  if (task.status === 'done') return { state: 'neutral', label: 'Done' };
  if (!task.dueDate) return { state: 'neutral', label: 'No due date' };

  // End of the due day, local time.
  const due = new Date(task.dueDate + 'T23:59:59');
  const msLeft = due.getTime() - Date.now();

  if (msLeft < 0) {
    const daysLate = Math.ceil(-msLeft / DAY);
    return { state: 'overdue', label: daysLate <= 1 ? 'Overdue' : `Overdue ${daysLate}d` };
  }
  if (msLeft < DAY) return { state: 'warning', label: 'Due today' };
  if (msLeft < 2 * DAY) return { state: 'warning', label: 'Due tomorrow' };
  return { state: 'safe', label: `Due in ${Math.floor(msLeft / DAY)}d` };
}