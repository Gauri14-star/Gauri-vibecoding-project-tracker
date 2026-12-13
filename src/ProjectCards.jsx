// Top row of pastel cards (one per teammate + the whole project), like the inspo.
import Icon from './Icons.jsx';
import { Avatar } from './TeamStrip.jsx';
import { PASTELS, OWNER_PASTEL } from './palette.js';

const ROLES = {
  Gauri: 'Designs, decides and reviews every task',
  Claude: 'Writes features and briefings',
  'GitHub Copilot': 'Quick fixes inside the editor',
};

function AvatarStack({ names, count }) {
  return (
    <div className="flex items-center">
      {names.slice(0, 3).map((n, i) => (
        <span key={n} className={i ? '-ml-1.5' : ''}>
          <Avatar name={n} size="h-7 w-7 text-[10px]" ring="ring-2 ring-white/90" />
        </span>
      ))}
      <span className="-ml-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#6B7280] ring-2 ring-white/90">
        {count}
      </span>
    </div>
  );
}

function Card({ color, title, subtitle, names, count, pct, label }) {
  const p = PASTELS[color];
  return (
    <div className="relative overflow-hidden rounded-2xl text-white shadow-[0_8px_24px_-12px_rgba(80,80,160,0.45)]" style={{ background: p.card }}>
      <div className="px-4 pb-4 pt-3.5">
        <div className="flex items-center justify-between">
          <AvatarStack names={names} count={count} />
          <button type="button" aria-label={`More options for ${title}`} className="rounded-full p-1 text-white/90 hover:bg-white/15">
            <Icon name="dots" className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>
        <p className="mt-2 truncate text-[17px] font-semibold">{title}</p>
        <p className="truncate text-[13px] text-white/90">{subtitle}</p>
      </div>
      <div
        className="flex h-4"
        role="progressbar"
        aria-valuenow={Math.round(pct * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        style={{ background: p.track }}
      >
        <div style={{ width: `${Math.max(pct, 0.04) * 100}%`, background: p.strip }} />
      </div>
    </div>
  );
}

export default function ProjectCards({ team, tasks }) {
  const done = tasks.filter((t) => t.status === 'done').length;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {team.map((name) => {
        const mine = tasks.filter((t) => t.assignee === name);
        const myDone = mine.filter((t) => t.status === 'done').length;
        const active = mine.find((t) => t.status !== 'done');
        return (
          <Card
            key={name}
            color={OWNER_PASTEL[name] || 'pink'}
            title={name}
            subtitle={active ? `Now: ${active.title}` : ROLES[name] || 'Free right now'}
            names={[name]}
            count={mine.length}
            pct={mine.length ? myDone / mine.length : 0}
            label={`${name}: ${myDone} of ${mine.length} tasks done`}
          />
        );
      })}
      <Card
        color="pink"
        title="Whole project"
        subtitle={`${done} of ${tasks.length} tasks shipped`}
        names={team}
        count={tasks.length}
        pct={tasks.length ? done / tasks.length : 0}
        label={`Whole project: ${done} of ${tasks.length} tasks done`}
      />
    </div>
  );
}
