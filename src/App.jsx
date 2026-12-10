import { useState, useEffect } from 'react';
import Board from './Board.jsx';
import { SEED_TASKS } from './seedTasks.js';
import TaskModal from './TaskModal.jsx';
import TeamStrip, { Toast } from './TeamStrip.jsx';
import { copyTaskContext } from './copyContext.js';

// The four columns of the board, in render order.
export const STAGES = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
];

// The only valid values for task.assignee (PRD section 8).
export const TEAM = ['Gauri', 'Claude', 'GitHub Copilot'];

// Tiny localStorage hook - survives reloads.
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
      // ignore storage errors
    }
  }, [key, value]);

  return [value, setValue];
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', SEED_TASKS);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');
  const [highlightId, setHighlightId] = useState(null);

  function showToast(message, id = null) {
    setToast(message);
    setHighlightId(id);
    setTimeout(() => {
      setToast('');
      setHighlightId(null);
    }, 2000);
  }

  function handOff(id, name) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, assignee: name } : t)));
    showToast(`Handed off to ${name}.`, id);
  }

  async function copyContext(task) {
    try {
      await copyTaskContext(task);
      showToast('Context copied! Paste it into your AI chat.', task.id || null);
    } catch {
      showToast('Could not copy - please try again.');
    }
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

  return (
    <div className="min-h-screen p-6">
      <header className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">VibeBoard</h1>
          <p className="text-sm text-text-muted">Track every vibecoding task from prompt to ship.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({})}
          className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-accent"
        >
          + New vibe task
        </button>
      </header>

      <TeamStrip team={TEAM} tasks={tasks} />

      <Board
        tasks={tasks}
        stages={STAGES}
        team={TEAM}
        onOpen={setEditing}
        onHandoff={handOff}
        onCopy={copyContext}
        highlightId={highlightId}
      />

      {editing && (
        <TaskModal
          task={editing}
          team={TEAM}
          stages={STAGES}
          onSave={saveTask}
          onDelete={deleteTask}
          onClose={() => setEditing(null)}
          onCopy={copyContext}
        />
      )}

      <Toast message={toast} />
    </div>
  );
}
