// Live presence: who is looking at the board right now.
// - With VITE_SUPABASE_URL + VITE_SUPABASE_KEY set: real visitors anywhere, via Supabase Realtime Presence.
// - Without them: demo mode across browser tabs on this device (BroadcastChannel).
import { useEffect, useRef, useState } from 'react';

const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_KEY;
export const PRESENCE_MODE = SB_URL && SB_KEY ? 'supabase' : 'local';

const ROOM = 'aivora-live';
const NAME_KEY = 'fetchpup.viewer.name';
const ID_KEY = 'fetchpup.viewer.id';
const ADJ = ['Sleepy', 'Curious', 'Happy', 'Fluffy', 'Zoomy', 'Brave', 'Sunny', 'Tiny', 'Bouncy', 'Cosy'];
const BREEDS = ['Shiba', 'Corgi', 'Beagle', 'Pug', 'Husky', 'Poodle', 'Dachshund', 'Samoyed', 'Collie', 'Pomeranian'];
export const VIEWER_COLORS = ['purple', 'blue', 'yellow', 'pink'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const newId = () => Math.random().toString(36).slice(2, 10);

function store(kind) {
  try {
    return kind === 'session' ? sessionStorage : localStorage;
  } catch {
    return null;
  }
}

// Supabase mode: one id and name per browser (its tabs count as one viewer).
// Demo mode: one per tab, so opening a second tab shows a second viewer.
function idStoreKind() {
  return PRESENCE_MODE === 'supabase' ? 'local' : 'session';
}

function identity() {
  const idStore = store(idStoreKind());
  let name = idStore?.getItem(NAME_KEY);
  if (!name) {
    name = `${pick(ADJ)} ${pick(BREEDS)}`;
    idStore?.setItem(NAME_KEY, name);
  }
  let id = idStore?.getItem(ID_KEY);
  if (!id) {
    id = newId();
    idStore?.setItem(ID_KEY, id);
  }
  let hash = 0;
  for (const ch of id) hash = (hash + ch.charCodeAt(0)) % 997;
  return { id, name, color: VIEWER_COLORS[hash % VIEWER_COLORS.length], since: new Date().toISOString() };
}

export function renameMe(name) {
  store(idStoreKind())?.setItem(NAME_KEY, name);
}

export function usePresence(page) {
  const me = useRef(identity());
  const [viewers, setViewers] = useState([{ ...me.current, page, me: true }]);
  const [status, setStatus] = useState('connecting');
  const api = useRef({ update: () => {} });
  const pageRef = useRef(page);
  pageRef.current = page;

  useEffect(() => {
    let stopped = false;
    let cleanup = () => {};

    if (PRESENCE_MODE === 'supabase') {
      // If nothing connects within 12 s, the URL or key is probably wrong.
      const giveUp = setTimeout(() => setStatus((st) => (st === 'connecting' ? 'offline' : st)), 12000);
      const prevCleanup = () => clearTimeout(giveUp);
      cleanup = prevCleanup;
      (async () => {
        const { createClient } = await import('@supabase/supabase-js');
        if (stopped) return;
        const sb = createClient(SB_URL, SB_KEY);
        const ch = sb.channel(ROOM, { config: { presence: { key: me.current.id } } });
        const payload = () => ({ name: me.current.name, color: me.current.color, since: me.current.since, page: pageRef.current });
        ch.on('presence', { event: 'sync' }, () => {
          const state = ch.presenceState();
          setViewers(
            Object.entries(state).map(([id, metas]) => ({ ...metas[metas.length - 1], id, me: id === me.current.id })),
          );
        });
        ch.subscribe(async (s) => {
          if (s === 'SUBSCRIBED') {
            setStatus('live');
            await ch.track(payload());
          } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') {
            setStatus('offline');
          }
        });
        api.current.update = () => ch.track(payload());
        cleanup = () => {
          prevCleanup();
          sb.removeChannel(ch);
        };
      })().catch(() => setStatus('offline'));
    } else if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(ROOM);
      const others = new Map();
      const mine = () => ({ ...me.current, page: pageRef.current });
      const publish = () => {
        const now = Date.now();
        for (const [id, v] of others) if (now - v.seen > 7000) others.delete(id);
        setViewers([{ ...mine(), me: true }, ...[...others.values()].map((v) => v.viewer)]);
      };
      bc.onmessage = (e) => {
        const { type, viewer } = e.data || {};
        if (!viewer || viewer.id === me.current.id) return;
        if (type === 'bye') others.delete(viewer.id);
        else {
          const isNew = !others.has(viewer.id);
          others.set(viewer.id, { viewer, seen: Date.now() });
          if (type === 'hello' && isNew) bc.postMessage({ type: 'beat', viewer: mine() });
        }
        publish();
      };
      const beat = () => bc.postMessage({ type: 'beat', viewer: mine() });
      bc.postMessage({ type: 'hello', viewer: mine() });
      const timer = setInterval(() => {
        beat();
        publish();
      }, 2500);
      const bye = () => bc.postMessage({ type: 'bye', viewer: mine() });
      window.addEventListener('pagehide', bye);
      setStatus('demo');
      api.current.update = () => {
        beat();
        publish();
      };
      cleanup = () => {
        bye();
        clearInterval(timer);
        window.removeEventListener('pagehide', bye);
        bc.close();
      };
    } else {
      setStatus('offline');
    }

    return () => {
      stopped = true;
      cleanup();
    };
  }, []);

  // Tell the others when I switch pages.
  useEffect(() => {
    api.current.update();
  }, [page]);

  function rename(name) {
    const clean = name.trim().slice(0, 24);
    if (!clean) return;
    renameMe(clean);
    me.current = { ...me.current, name: clean };
    setViewers((vs) => vs.map((v) => (v.me ? { ...v, name: clean } : v)));
    api.current.update();
  }

  return { viewers, status, me: me.current, rename };
}
