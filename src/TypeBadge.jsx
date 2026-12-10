// Shared feature / bug look (M6 tag-style).
// Used on the board cards AND in the modal so colors and icons always match.

export const TYPE_STYLES = {
  feature: {
    label: 'Feature',
    stripe: 'before:bg-type-feature',
    topBar: 'bg-gradient-to-r from-type-feature to-brand-accent',
    badge: 'bg-sky-50 text-type-feature ring-1 ring-type-feature/30',
  },
  bug: {
    label: 'Bug',
    stripe: 'before:bg-type-bug',
    topBar: 'bg-gradient-to-r from-type-bug to-due-warning',
    badge: 'bg-rose-50 text-type-bug ring-1 ring-type-bug/30',
  },
};

function FeatureIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />
    </svg>
  );
}

function BugIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <rect x="8" y="7" width="8" height="12" rx="4" />
      <path d="M9 4l1.5 3M15 4l-1.5 3M3 10h5M16 10h5M3 16h5M16 16h5" />
    </svg>
  );
}

export default function TypeBadge({ type }) {
  const style = TYPE_STYLES[type] || TYPE_STYLES.feature;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${style.badge}`}>
      {type === 'bug' ? <BugIcon /> : <FeatureIcon />}
      {style.label}
    </span>
  );
}
