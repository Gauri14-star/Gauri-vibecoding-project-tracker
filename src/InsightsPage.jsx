// AI Insights page. Simple stats for now; the AI Scoreboard comes in a later step.
export default function InsightsPage({ tasks, team }) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const bugs = tasks.filter((t) => t.type === 'bug').length;
  const prompts = tasks.flatMap((t) => t.prompts || []);
  const worked = prompts.filter((p) => p.outcome === 'worked').length;

  const stats = [
    { label: 'Tasks shipped', value: `${done}/${total}` },
    { label: 'Open bugs', value: tasks.filter((t) => t.type === 'bug' && t.status !== 'done').length + ` of ${bugs}` },
    { label: 'Prompts logged', value: prompts.length },
    { label: 'Prompts that worked', value: prompts.length ? `${Math.round((worked / prompts.length) * 100)}%` : '-' },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#ECEEFB]">
            <p className="font-heading text-3xl font-bold text-text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-text-muted">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="rounded-3xl border-2 border-dashed border-[#D0D4F5] bg-white/70 p-8 text-center">
        <p className="font-heading text-lg font-bold text-text-primary">AI Scoreboard coming next</p>
        <p className="text-sm text-text-muted">Which of {team.join(', ')} gets your prompts right most often.</p>
      </div>
    </div>
  );
}
