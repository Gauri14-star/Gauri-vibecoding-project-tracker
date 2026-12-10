// Mock tasks so the board is not empty on first load (M4 data-model).
// Due dates are relative to today so the demo always looks right.

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export const SEED_TASKS = [
  {
    id: 't1',
    title: 'Hero copy for portfolio',
    description: 'Write the headline and intro text for the landing page.',
    type: 'feature',
    status: 'todo',
    assignee: 'Claude',
    dueDate: daysFromNow(5),
    createdDate: daysFromNow(0),
  },
  {
    id: 't2',
    title: 'Fix mobile nav overlap',
    description: 'The menu covers the logo on small screens.',
    type: 'bug',
    status: 'in-progress',
    assignee: 'Gauri',
    dueDate: daysFromNow(0),
    createdDate: daysFromNow(-2),
  },
  {
    id: 't3',
    title: 'CV layout',
    description: 'Two-column CV page with downloadable PDF.',
    type: 'feature',
    status: 'review',
    assignee: 'GitHub Copilot',
    dueDate: daysFromNow(-1),
    createdDate: daysFromNow(-4),
  },
  {
    id: 't4',
    title: 'PRD done',
    description: 'Fill in all TODOs in PRD.md.',
    type: 'feature',
    status: 'done',
    assignee: 'Gauri',
    dueDate: daysFromNow(-1),
    createdDate: daysFromNow(-3),
  },
];