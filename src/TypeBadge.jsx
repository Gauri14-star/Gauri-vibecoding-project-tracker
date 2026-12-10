// Shared feature / bug look (M6 tag-style).
// Used on the board cards AND in the modal so colors and icons always match.

export const TYPE_STYLES = {
  feature: {
    label: 'Feature',
    stripe: 'border-l-type-feature',
    topBar: 'bg-type-feature',
    badge: 'bg-type-feature/10 text-type-feature',
  },
  bug: {
    label: 'Bug',
    stripe: 'border-l-type-bug',
    topBar: 'bg-type-bug',
    badge: 'bg-type-bug/10 text-type-bug',
  },
};

function FeatureIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />
    </svg>
  );
}

function BugIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="8" y="7" width="8" height="12" rx="4" />
      <path d="M9 4l1.5 3M15 4l-1.5 3M3 10h5M16 10h5M3 16h5M16 16h5" />
    </svg>
  );
}

export default function TypeBadge({ type }) {
  const style = TYPE_STYLES[type] || TYPE_STYLES.feature;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${style.badge}`}>
      {type === 'bug' ? <BugIcon /> : <FeatureIcon />}
      {style.label}
    </span>
  );
}