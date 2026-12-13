// Demo board for the pitch (M13 pitch-ready).
// Due dates are relative to today so the colors always look right on stage.

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function hoursAgo(h) {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
}

export const SEED_TASKS = [
  // ---------- To Do ----------
  {
    id: 't1',
    time: '09:00',
    title: 'Dark/light contrast audit',
    description: 'Run every text color through a WCAG checker and fix anything under 4.5:1.',
    type: 'feature',
    status: 'todo',
    assignee: 'Gauri',
    dueDate: daysFromNow(5),
    createdDate: daysFromNow(0),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [],
  },
  {
    id: 't2',
    time: '10:30',
    title: 'Export board as Markdown',
    description: 'One button that downloads all tasks + contexts as a .md file for the Vibe Coding History deliverable.',
    type: 'feature',
    status: 'todo',
    assignee: 'Claude',
    dueDate: daysFromNow(1),
    createdDate: daysFromNow(0),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [],
  },
  {
    id: 't3',
    time: '13:00',
    title: 'Date picker shows wrong day in Safari',
    description: 'Due date is off by one in Safari because of timezone parsing.',
    type: 'bug',
    status: 'todo',
    assignee: 'GitHub Copilot',
    dueDate: daysFromNow(3),
    createdDate: daysFromNow(-1),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p20',
        text: 'Fix new Date() showing the wrong day in Safari',
        tool: 'ChatGPT',
        outcome: 'failed',
        at: hoursAgo(20),
      },
      {
        id: 'p21',
        text: 'Parse YYYY-MM-DD as a local date, not UTC, and explain why Safari differs',
        tool: 'Copilot',
        outcome: 'failed',
        at: hoursAgo(18),
      },
    ],
  },

  // ---------- In Progress ----------
  {
    id: 't4',
    time: '09:30',
    title: 'Drag and drop between columns',
    description: 'Cards can be dragged to any column. Dropping into Done fires confetti. Must also work with the keyboard.',
    type: 'feature',
    status: 'in-progress',
    assignee: 'Claude',
    dueDate: daysFromNow(0),
    createdDate: daysFromNow(-2),
    context: `## Background
React + Vite + Tailwind Kanban. Tasks live in localStorage under "vibetracker.tasks".
Columns come from the STAGES array (todo, in-progress, review, done).

## Constraints
- No new libraries (no react-beautiful-dnd), native HTML5 drag events only
- Must be keyboard accessible (arrow keys move a focused card)
- Respect prefers-reduced-motion for the confetti

## Tried so far
- dnd-kit: too heavy for a 3-hour hackathon
- Native drag works, but text got selected while dragging -> fixed with select-none

## Pick up
Add a glowing drop-zone highlight on the column you hover over.`,
    contextTool: 'Claude',
    contextUpdatedAt: hoursAgo(1),
    prompts: [
      {
        id: 'p1',
        text: 'Add drag and drop to my Kanban using dnd-kit',
        tool: 'Cursor',
        outcome: 'failed',
        at: hoursAgo(3),
      },
      {
        id: 'p2',
        text: 'Use native HTML5 onDragStart/onDrop only, no libraries, keep my Tailwind classes',
        tool: 'Claude',
        outcome: 'worked',
        at: hoursAgo(2),
      },
      {
        id: 'p3',
        text: 'Make ArrowLeft/ArrowRight move a focused card to the previous/next column',
        tool: 'Claude',
        outcome: 'worked',
        at: hoursAgo(1),
      },
    ],
  },
  {
    id: 't5',
    time: '11:00',
    title: 'Mobile layout breaks under 640px',
    description: 'Columns overflow horizontally on phones; cards are cut off.',
    type: 'bug',
    status: 'in-progress',
    assignee: 'Gauri',
    dueDate: daysFromNow(-1),
    createdDate: daysFromNow(-3),
    context: `## Background
Board uses grid-cols-4 on every screen size.

## Tried so far
Horizontal scroll felt bad on iPhone.

## Pick up
Stack columns: grid-cols-1 md:grid-cols-2 xl:grid-cols-4.`,
    contextTool: 'GitHub Copilot',
    contextUpdatedAt: hoursAgo(5),
    prompts: [
      {
        id: 'p4',
        text: 'Make the board scroll horizontally on mobile',
        tool: 'Copilot',
        outcome: 'failed',
        at: hoursAgo(6),
      },
    ],
  },
  {
    id: 't6',
    time: '14:00',
    title: 'Prompt Timeline on every task',
    description: 'Log each prompt, the AI tool, and whether it worked. Show "3 prompts / 2 worked" on the card.',
    type: 'feature',
    status: 'in-progress',
    assignee: 'GitHub Copilot',
    dueDate: daysFromNow(2),
    createdDate: daysFromNow(-1),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p5',
        text: 'Create a PromptTimeline component with a vertical line and green/red dots',
        tool: 'Copilot',
        outcome: 'worked',
        at: hoursAgo(4),
      },
    ],
  },

  // ---------- Review ----------
  {
    id: 't7',
    time: '09:00',
    title: 'Copy Context button',
    description: 'Copies title, description, context and prompt history as clean Markdown for any AI chat.',
    type: 'feature',
    status: 'review',
    assignee: 'Claude',
    dueDate: daysFromNow(1),
    createdDate: daysFromNow(-3),
    context: '',
    contextTool: 'Claude',
    contextUpdatedAt: hoursAgo(8),
    prompts: [
      {
        id: 'p6',
        text: 'Write a buildContextBlock(task) function that returns a Markdown briefing',
        tool: 'Claude',
        outcome: 'worked',
        at: hoursAgo(9),
      },
      {
        id: 'p7',
        text: 'Clipboard fails in some browsers - add a textarea fallback',
        tool: 'Claude',
        outcome: 'worked',
        at: hoursAgo(8),
      },
    ],
  },
  {
    id: 't8',
    time: '15:00',
    title: 'Toast hides behind the modal',
    description: 'The "Context copied" toast appears under the dark overlay.',
    type: 'bug',
    status: 'review',
    assignee: 'Gauri',
    dueDate: daysFromNow(4),
    createdDate: daysFromNow(-2),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p22',
        text: 'Toast is hidden behind the modal, fix it',
        tool: 'ChatGPT',
        outcome: 'failed',
        at: hoursAgo(30),
      },
      {
        id: 'p23',
        text: 'Modal overlay is z-50; give the toast z-[60] and keep it fixed to the bottom center',
        tool: 'Claude',
        outcome: 'worked',
        at: hoursAgo(29),
      },
    ],
  },
  {
    id: 't9',
    time: '10:00',
    title: 'Deliverables anchor board',
    description: 'Four pinned slots (Presentation, Demo, Report, Documentation) with a status dot.',
    type: 'feature',
    status: 'review',
    assignee: 'GitHub Copilot',
    dueDate: daysFromNow(-2),
    createdDate: daysFromNow(-4),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p24',
        text: 'Build a deliverables section with 4 link slots',
        tool: 'Lovable',
        outcome: 'failed',
        at: hoursAgo(50),
      },
      {
        id: 'p25',
        text: 'Add 4 pinned link cards (Presentation, Demo, Report, Docs) saved to localStorage, React + Tailwind only',
        tool: 'ChatGPT',
        outcome: 'worked',
        at: hoursAgo(48),
      },
    ],
  },

  // ---------- Done ----------
  {
    id: 't10',
    time: '09:30',
    title: 'PRD and design system',
    description: 'Filled PRD.md and DESIGN.md, colors moved into tailwind.config.js.',
    type: 'feature',
    status: 'done',
    assignee: 'Gauri',
    dueDate: daysFromNow(-3),
    createdDate: daysFromNow(-5),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p26',
        text: 'Write a one-page PRD for a vibecoding project tracker with goals, users and out of scope',
        tool: 'ChatGPT',
        outcome: 'worked',
        at: hoursAgo(100),
      },
      {
        id: 'p27',
        text: 'Turn this PRD into a DESIGN.md with color tokens and type scale',
        tool: 'Claude',
        outcome: 'worked',
        at: hoursAgo(98),
      },
    ],
  },
  {
    id: 't11',
    time: '12:00',
    title: 'Kanban board with four columns',
    description: 'To Do, In Progress, Review, Done with seeded tasks.',
    type: 'feature',
    status: 'done',
    assignee: 'Claude',
    dueDate: daysFromNow(-2),
    createdDate: daysFromNow(-5),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p28',
        text: 'Create a 4-column Kanban board in React with Tailwind, cards from an array',
        tool: 'Copilot',
        outcome: 'worked',
        at: hoursAgo(90),
      },
      {
        id: 'p29',
        text: 'Add a count badge next to each column title',
        tool: 'Cursor',
        outcome: 'worked',
        at: hoursAgo(88),
      },
    ],
  },
  {
    id: 't12',
    time: '14:30',
    title: 'Tailwind colors not loading',
    description: 'Custom tokens were invisible until the dev server was restarted.',
    type: 'bug',
    status: 'done',
    assignee: 'GitHub Copilot',
    dueDate: daysFromNow(-1),
    createdDate: daysFromNow(-2),
    context: '',
    contextTool: null,
    contextUpdatedAt: null,
    prompts: [
      {
        id: 'p8',
        text: 'Why are my bg-brand-primary classes not applied?',
        tool: 'Copilot',
        outcome: 'worked',
        at: hoursAgo(20),
      },
    ],
  },
];
