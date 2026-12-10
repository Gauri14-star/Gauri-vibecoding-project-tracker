// Due-date color states (M8 due-tint). No new field: everything is derived from task.dueDate.

const DAY = 24 * 60 * 60 * 1000;

export const DUE_STYLES = {
  safe: {
    card: 'bg-[radial-gradient(120%_80%_at_100%_0%,rgba(16,185,129,0.12),transparent_60%)]',
    pill: 'bg-emerald-50 text-due-safe ring-1 ring-due-safe/30',
  },
  warning: {
    card: 'bg-[radial-gradient(120%_80%_at_100%_0%,rgba(245,158,11,0.16),transparent_60%)]',
    pill: 'bg-amber-50 text-due-warning ring-1 ring-due-warning/30',
  },
  overdue: {
    card: 'bg-[radial-gradient(120%_80%_at_100%_0%,rgba(225,29,72,0.12),transparent_60%)]',
    pill: 'bg-red-50 text-due-overdue ring-1 ring-due-overdue/30',
  },
  neutral: {
    card: '',
    pill: 'bg-slate-100 text-due-neutral ring-1 ring-slate-300',
  },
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
