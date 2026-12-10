import { useState, useEffect } from 'react';
import Board from './Board.jsx';
import { SEED_TASKS } from './seedTasks.js';
import TaskModal from './TaskModal.jsx';
import TeamStrip, { Toast } from './TeamStrip.jsx';
import { copyTaskContext } from './copyContext.js';
import AnchorBoard, { DEFAULT_ANCHORS } from './AnchorBoard.jsx';
import { launchConfetti } from './confetti.js';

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
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks.demo', SEED_TASKS);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');
  const [highlightId, setHighlightId] = useState(null);
  const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', DEFAULT_ANCHORS);

  function updateAnchor(id, url) {
    setAnchors((prev) => prev.map((a) => (a.id === id ? { ...a, url } : a)));
  }

  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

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

  // Drag and drop / keyboard move (M12 secret-sauce).
  function moveTask(id, status) {
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    const label = STAGES.find((s) => s.id === status).label;
    if (status === 'done') {
      launchConfetti();
      showToast(`Shipped! "${task.title}" is done.`, id);
    } else {
      showToast(`Moved to ${label}.`, id);
    }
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
      const before = tasks.find((t) => t.id === task.id);
      if (before && before.status !== 'done' && task.status === 'done') launchConfetti();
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
    <div className="mx-auto min-h-screen max-w-[1440px] px-6 py-8">
      <div className="aurora" />
      <div className="grid-overlay" />

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white bg-white/80 shadow-md backdrop-blur">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-200/60 to-emerald-200/60 blur-md" />
            <svg viewBox="0 0 24 24" className="relative h-6 w-6 text-brand-primary" fill="currentColor" aria-hidden="true">
              <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />
            </svg>
          </div>
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-text-primary">
              <span className="neon-text">Vibe</span>Board
            </h1>
            <p className="font-mono text-xs text-text-muted">track every vibecoding task / prompt -&gt; ship</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="glass hidden items-center gap-3 rounded-2xl px-4 py-2.5 sm:flex">
            <div className="text-right">
              <p className="font-mono text-lg font-bold leading-none text-text-primary">{progress}%</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                {doneCount}/{tasks.length} shipped
              </p>
            </div>
            <div
              className="h-9 w-9 rounded-full "
              style={{ background: `conic-gradient(#0E7490, #047857 ${progress * 3.6}deg, #CBD5E1 0deg)` }}
            >
              <div className="m-[4px] h-[28px] w-[28px] rounded-full bg-white" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditing({})}
            className="neon-button rounded-2xl px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5"
          >
            + New vibe task
          </button>
        </div>
      </header>

      <AnchorBoard anchors={anchors} onChange={updateAnchor} />

      <TeamStrip team={TEAM} tasks={tasks} />

      <Board
        tasks={tasks}
        stages={STAGES}
        team={TEAM}
        onOpen={setEditing}
        onHandoff={handOff}
        onCopy={copyContext}
        onDropTask={moveTask}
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
