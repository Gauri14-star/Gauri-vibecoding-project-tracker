import { useState, useEffect } from 'react';
import Board from './Board.jsx';
import { SEED_TASKS } from './seedTasks.js';
import TaskModal from './TaskModal.jsx';
import TeamStrip, { Toast } from './TeamStrip.jsx';

/**
 * Vibecoding Project Tracker — starter scaffold.
 *
 * This file is intentionally almost empty. The boilerplate (Vite, React,
 * Tailwind) is configured for you, plus a few shared constants and a
 * localStorage helper. Everything visible on screen, you build.
 *
 * Where to start (build sequence in Phase 3):
 *   - M4  data-model    : render the four columns and the task cards below.
 *   - M5  crud-modal    : add the "+" button modal and the edit-on-click modal.
 *   - M6  tag-style     : feature vs. bug color coding (uses DESIGN.md §2 colors).
 *   - M7  task-owner    : assignee badge (you or an AI teammate) + "Hand off to..." dropdown.
 *   - M8  due-tint      : color cards by due date (uses DESIGN.md §2 due-state colors).
 *   - M9  context       : a curated Context briefing field on the modal.
 *   - M10 copy-prompt   : a "Copy as Prompt Context" button that serializes the task + context.
 *   - M11 project-deliverables : the Anchor Board above the Kanban.
 *   - M12 secret-sauce  : the one open-ended thing that makes your tracker yours.
 *
 * Search the file for `TODO M<n>` to find the right hook for each milestone.
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'feature'|'bug'} type
 * @property {'todo'|'in-progress'|'review'|'done'} status
 * @property {string} assignee
 * @property {string|null} dueDate     ISO 'YYYY-MM-DD'
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'done',        label: 'Done' },
];

// Replace these placeholders with your name and your AI teammates from PRD §8 before M4.
// They become the only valid values for `Task.assignee`.
export const TEAM = ['Gauri', 'Claude', 'GitHub Copilot'];

/**
 * A tiny localStorage hook — survives reloads, no library needed.
 *
 * Usage:
 *   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', []);
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private-mode error — silently ignore for hackathon */
    }
  }, [key, value]);

  return [value, setValue];
}

export default function App() {
    const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);
      const [editing, setEditing] = useState(null);
      const [toast, setToast] = useState('');
      const [highlightId, setHighlightId] = useState(null);

  function handOff(id, name) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, assignee: name } : t)));
    setToast(`Handed off to ${name}.`);
    setHighlightId(id);
    setTimeout(() => {
      setToast('');
      setHighlightId(null);
    }, 2000);
  }

  function saveTask(task) {
    if (task.id) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setTasks((prev) => [...prev, { ...task, id: String(Date.now()), createdDate: today }]);
    }
    setEditing(null);
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this task? This can't be undone.")) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setEditing(null);
  }
  // TODO M4 data-model:
  //   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', [/* 3-4 seed tasks */]);
  //
  // TODO M5 crud-modal:
  //   const [editing, setEditing] = useState(null);
  //
  // TODO M11 project-deliverables:
  //   const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', [...]);

  return (
    <div className="min-h-screen p-6">
        <header className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            VibeBoard
          </h1>
          <p className="text-sm text-text-muted">
            Track every vibecoding task from prompt to ship.
          </p>
        </div>
        <button
          onClick={() => setEditing({})}
          className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-accent"
        >
          + New vibe task
        </button>
      </header>

      {/* TODO M11 project-deliverables: render the Anchor Board (Presentation / Demo / Report / Documentation) above the board. */}

      {/*
        TODO M4 data-model:
          Render a Kanban board with the four columns from STAGES.
          Each column should display the tasks whose status matches its id.
          Pre-populate 3-4 mock tasks so the board isn't empty on first load.

        TODO M5 crud-modal:
          Add a "+" button that opens a modal with every Task field.
          Clicking a card should open the same modal in edit mode.
      */}
            <TeamStrip team={TEAM} tasks={tasks} />

      <Board
        tasks={tasks}
        stages={STAGES}
        team={TEAM}
        onOpen={setEditing}
        onHandoff={handOff}
        highlightId={highlightId}
      />

      <Toast message={toast} />
    </div>
  );
}
