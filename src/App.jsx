import { useState, useEffect } from 'react';
import { SEED_TASKS } from './seedTasks.js';
import TaskModal from './TaskModal.jsx';
import Sidebar from './Sidebar.jsx';
import ProjectCards from './ProjectCards.jsx';
import StatusCards from './StatusCards.jsx';
import WeekCalendar from './WeekCalendar.jsx';
import TeamPage from './TeamPage.jsx';
import InsightsPage from './InsightsPage.jsx';
import LiveViewers from './LiveViewers.jsx';
import VibeReplay from './VibeReplay.jsx';
import { logMove } from './history.js';
import Icon from './Icons.jsx';
import { copyTaskContext } from './copyContext.js';
import AnchorBoard, { DEFAULT_ANCHORS } from './AnchorBoard.jsx';
import { launchConfetti } from './confetti.js';
import { mochi } from './mochiBus.js';
import MochiBuddy from './Mochi.jsx';
import { getDueState } from './dueTint.js';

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
  const [tasks, setTasks] = useLocalStorage('fetchpup.tasks', SEED_TASKS);
  const [editing, setEditing] = useState(null);
  const [replaying, setReplaying] = useState(false);
  const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', DEFAULT_ANCHORS);
  const [page, setPage] = useState('board');

  function updateAnchor(id, url) {
    setAnchors((prev) => prev.map((a) => (a.id === id ? { ...a, url } : a)));
  }

  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  function handOff(id, name) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, assignee: name } : t)));
    mochi('handoff', { label: name });
  }

  // Mochi hops onto the task window while it is open.
  const editingOpen = Boolean(editing);
  useEffect(() => {
    if (editing) mochi('modal-open', { isNew: !editing.id, title: editing.title });
    else mochi('modal-close');
    // only when the window opens or closes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingOpen]);

  // Drag and drop / keyboard move (M12 secret-sauce).
  function moveTask(id, status) {
    const prev = tasks.find((t) => t.id === id);
    if (prev) logMove(id, prev.status, status);
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    const label = STAGES.find((s) => s.id === status).label;
    if (status === 'done') {
      launchConfetti();
      mochi('done', { title: task.title });
    } else {
      mochi('moved', { label });
    }
  }

  async function copyContext(task) {
    try {
      await copyTaskContext(task);
      mochi('copied');
    } catch {
      mochi('copy-failed');
    }
  }

  // Tell Mochi if a saved task is overdue or due very soon (different sounds for each).
  function dueAlert(task) {
    const due = getDueState(task);
    if (due.state === 'overdue') {
      mochi('overdue', { title: task.title });
      return true;
    }
    if (due.state === 'warning') {
      mochi('urgent', { title: task.title, label: due.label.toLowerCase() });
      return true;
    }
    return false;
  }

  function saveTask(task) {
    if (task.id) {
      const before = tasks.find((t) => t.id === task.id);
      if (before) logMove(task.id, before.status, task.status);
      if (before && before.status !== 'done' && task.status === 'done') {
        launchConfetti();
        mochi('done', { title: task.title });
      }
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
      if (before && before.dueDate !== task.dueDate) dueAlert(task);
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setTasks((prev) => [...prev, { ...task, id: String(Date.now()), createdDate: today }]);
      if (!dueAlert(task)) mochi('created');
    }
    setEditing(null);
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this task? This can't be undone.")) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    mochi('deleted');
    setEditing(null);
  }

  const titles = {
    board: 'Project Tracker',
    insights: 'AI Insights',
    deliverables: 'Deliverables',
    team: 'Team',
  };

  const roundBtn = 'relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#374151] shadow-[0_4px_14px_-8px_rgba(80,80,160,0.4)] hover:text-[#1F2937]';

  return (
    <div className="min-h-screen p-4 lg:p-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1440px] overflow-hidden rounded-[40px] bg-surface-page shadow-[0_40px_80px_-30px_rgba(60,60,160,0.55)]">
        <Sidebar
          page={page}
          onNavigate={setPage}
          tasks={tasks}
          badges={{ deliverables: `${anchors.filter((a) => a.url).length}/${anchors.length}`, team: TEAM.length }}
        />

        <main className="scroll-thin min-w-0 flex-1 overflow-y-auto px-7 py-8">
          <header className="mb-6 flex items-center justify-between gap-4">
            <h1 className="text-[24px] font-semibold text-[#1F2937]">{titles[page]}</h1>
            <div className="flex items-center gap-3">
              <LiveViewers page={page} />
              <button type="button" onClick={() => setEditing({})} aria-label="New task" title="New task" className={roundBtn}>
                <Icon name="plus" className="h-5 w-5" strokeWidth={2.2} />
              </button>
              <button type="button" aria-label="Settings" title="Settings" className={roundBtn}>
                <Icon name="settings" className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Help" title="Help" className={roundBtn}>
                <Icon name="help" className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Notifications" title="Notifications" className={roundBtn}>
                <Icon name="bell" className="h-5 w-5" />
                <span aria-hidden="true" className="absolute right-3 top-2.5 h-2 w-2 rounded-full bg-[#F05A4A] ring-2 ring-white" />
              </button>
            </div>
          </header>

          {page === 'board' && (
            <div className="flex flex-col gap-6">
              <ProjectCards team={TEAM} tasks={tasks} />
              <StatusCards tasks={tasks} stages={STAGES} onOpen={setEditing} onDropTask={moveTask} />
              <WeekCalendar tasks={tasks} onOpen={setEditing} onReplay={() => setReplaying(true)} />
            </div>
          )}

          {page === 'insights' && <InsightsPage tasks={tasks} onOpenTask={(id) => setEditing(tasks.find((t) => t.id === id) || null)} />}

          {page === 'deliverables' && <AnchorBoard anchors={anchors} onChange={updateAnchor} />}

          {page === 'team' && <TeamPage team={TEAM} tasks={tasks} />}
        </main>
      </div>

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

      {replaying && <VibeReplay tasks={tasks} stages={STAGES} onClose={() => setReplaying(false)} />}
      <MochiBuddy tasks={tasks} />
    </div>
  );
}
