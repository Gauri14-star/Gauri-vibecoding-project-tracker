// "Who's watching" pill in the header, with a popover listing everyone online.
import { useEffect, useRef, useState } from 'react';
import { PASTELS } from './palette.js';
import { PRESENCE_MODE, usePresence } from './presence.js';
import { mochi } from './mochiBus.js';
import { timeAgo } from './timeAgo.js';

const PAGE_NAMES = { board: 'Board', insights: 'AI Insights', deliverables: 'Deliverables', team: 'Team' };

function ViewerDot({ v, size = 32 }) {
  const p = PASTELS[v.color] || PASTELS.purple;
  const initials = v.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white" style={{ width: size, height: size, background: p.circle, fontSize: size * 0.36 }} title={v.name}>
      {initials}
    </span>
  );
}

export default function LiveViewers({ page }) {
  const { viewers, status, rename } = usePresence(page);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const box = useRef(null);
  const known = useRef(new Set());
  const ready = useRef(false);

  // Mochi greets anyone who joins after the first couple of seconds (not the people already here).
  useEffect(() => {
    const t = setTimeout(() => {
      ready.current = true;
    }, 2500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    viewers.forEach((v) => {
      if (v.me || known.current.has(v.id)) return;
      known.current.add(v.id);
      if (ready.current) mochi('visitor', { label: v.name });
    });
  }, [viewers]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const me = viewers.find((v) => v.me);
  const sorted = [...viewers].sort((a, b) => (a.me ? -1 : b.me ? 1 : 0));
  const count = viewers.length;
  const live = status === 'live' || status === 'demo';

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setDraft(me?.name || '');
        }}
        aria-expanded={open}
        aria-label={`${count} ${count === 1 ? 'person' : 'people'} viewing now. Show who.`}
        title={`${count} viewing now`} className="flex h-11 items-center gap-2.5 rounded-full bg-white pl-3.5 pr-2 text-[#374151] shadow-[0_4px_14px_-8px_rgba(80,80,160,0.4)] hover:text-[#1F2937]"
      >
        <span className="relative flex h-2.5 w-2.5">
          {live && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F05A4A] opacity-60" />}
          <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${live ? 'bg-[#F05A4A]' : 'bg-[#9CA3AF]'}`} />
        </span>
        <span className="flex -space-x-2">
          {sorted.slice(0, 3).map((v) => (
            <ViewerDot key={v.id} v={v} size={28} />
          ))}
          {count > 3 && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEF1FF] text-[11px] font-semibold text-[#4F6AF0] ring-2 ring-white">+{count - 3}</span>
          )}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[300px] rounded-3xl bg-white p-4 shadow-[0_20px_40px_-16px_rgba(60,60,140,0.45)] ring-1 ring-[#ECEEFB]">
          <p className="text-[15px] font-semibold text-[#1F2937]">Viewing now</p>
          <p className="mb-3 text-[12px] text-[#6B7280]">
            {PRESENCE_MODE === 'supabase'
              ? status === 'live'
                ? 'Live for everyone with the link.'
                : status === 'offline'
                  ? "Couldn't reach Supabase. Check the URL and key in .env.local (or on Vercel), then restart."
                  : 'Connecting to Supabase...'
              : 'Demo mode: shows other tabs on this device. Add Supabase keys for real visitors.'}
          </p>
          <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
            {sorted.map((v) => (
              <li key={v.id} className="flex items-center gap-3 rounded-2xl px-2 py-1.5 hover:bg-[#F8F9FF]">
                <ViewerDot v={v} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-[#1F2937]">
                    {v.name} {v.me && <span className="font-normal text-[#6B7280]">(you)</span>}
                  </span>
                  <span className="block text-[12px] text-[#6B7280]">
                    On {PAGE_NAMES[v.page] || 'Board'} · since {timeAgo(v.since)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <form
            className="mt-3 flex gap-2 border-t border-[#EEF0F6] pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              rename(draft);
            }}
          >
            <label htmlFor="viewer-name" className="sr-only">
              Your display name
            </label>
            <input
              id="viewer-name"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={24}
              placeholder="Your name"
              className="min-w-0 flex-1 rounded-xl border border-[#E5E7EB] px-3 py-1.5 text-[13px] focus:border-[#94A5FD] focus:outline-none"
            />
            <button type="submit" className="neon-button rounded-xl px-3 py-1.5 text-[13px] font-semibold">
              Rename
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
