// Mochi, the Aivora puppy.
// - MochiLogo: the small mascot in the sidebar logo (blinks and wags).
// - MochiBuddy: the companion who walks along the bottom of the screen. She follows your
//   cursor and the task you are dragging, her eyes watch the cursor, she runs to the card
//   where something happens, barks when petted, and naps when nothing is going on.
import { useCallback, useEffect, useRef, useState } from 'react';
import { mochi, onMochi } from './mochiBus.js';
import { sounds, isMuted, setMuted } from './mochiSound.js';
import { getDueState } from './dueTint.js';

const NAP_AFTER_MS = 60000;
const SIZE = 68; // px
const FOLLOW_KEY = 'fetchpup.follow';
const MET_KEY = 'fetchpup.mochi.met';

function readFlag(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === 'on';
  } catch {
    return fallback;
  }
}
function writeFlag(key, on) {
  try {
    localStorage.setItem(key, on ? 'on' : 'off');
  } catch {
    /* storage blocked */
  }
}

export function Puppy({ mood = 'idle', collar = false }) {
  const sleeping = mood === 'sleep';
  const bone = mood === 'bone';
  const happy = mood === 'happy' || mood === 'jump' || bone;
  const sad = mood === 'sad';
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" aria-hidden="true">
      <g className="mochi-tail">
        <path d="M45 50c6-1 10-6 9-12-0.4-2 2-2.6 2.8-0.6 2 7-3 15-11 15.6z" fill="#E7A660" />
      </g>
      <g className="mochi-body">
        <ellipse cx="32" cy="51" rx="15" ry="11" fill="#F4C27F" />
        <ellipse cx="32" cy="54" rx="8" ry="7" fill="#FFF3E2" />
        <ellipse className="mochi-paw-l" cx="25" cy="61" rx="4.5" ry="3" fill="#FFF3E2" />
        <ellipse className="mochi-paw-r" cx="39" cy="61" rx="4.5" ry="3" fill="#FFF3E2" />
      </g>
      <g className="mochi-head">
        <path className={`mochi-ear-l ${sad ? 'mochi-ear-down' : ''}`} d="M17 15c-5 1-8 9-6 17 1 3 5 3 6 0l5-12c1-3-2-5.6-5-5z" fill="#B8733A" />
        <path className={`mochi-ear-r ${sad ? 'mochi-ear-down' : ''}`} d="M47 15c5 1 8 9 6 17-1 3-5 3-6 0l-5-12c-1-3 2-5.6 5-5z" fill="#B8733A" />
        <circle cx="32" cy="28" r="17" fill="#F4C27F" />
        <path d="M32 11c-3 4-3 8 0 10 3-2 3-6 0-10z" fill="#FFF3E2" />
        <ellipse cx="32" cy="35" rx="9.5" ry="7.5" fill="#FFF3E2" />
        <circle cx="22" cy="33" r="2.6" fill="#FF9EB4" opacity=".55" />
        <circle cx="42" cy="33" r="2.6" fill="#FF9EB4" opacity=".55" />

        {sleeping || happy ? (
          <g stroke="#3B2416" strokeWidth="2" fill="none" strokeLinecap="round">
            {sleeping ? (
              <>
                <path d="M23 27c1.5 1.5 3.5 1.5 5 0" />
                <path d="M36 27c1.5 1.5 3.5 1.5 5 0" />
              </>
            ) : (
              <>
                <path d="M23 28c1.5-2 3.5-2 5 0" />
                <path d="M36 28c1.5-2 3.5-2 5 0" />
              </>
            )}
          </g>
        ) : (
          // Outer group follows the cursor (CSS vars --lx/--ly), inner group blinks.
          <g className="mochi-look">
            <g className="mochi-eyes">
              <ellipse cx="25.5" cy="27" rx="2.6" ry="3" fill="#3B2416" />
              <ellipse cx="38.5" cy="27" rx="2.6" ry="3" fill="#3B2416" />
              <circle cx="26.4" cy="25.8" r="0.9" fill="#fff" />
              <circle cx="39.4" cy="25.8" r="0.9" fill="#fff" />
            </g>
          </g>
        )}

        <ellipse cx="32" cy="32" rx="3" ry="2.2" fill="#3B2416" />
        {happy ? (
          <>
            <path d="M28 35.5c1.2 2 6.8 2 8 0" stroke="#3B2416" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M30 37c0 3.5 4 3.5 4 0z" fill="#FF7A93" />
          </>
        ) : sad || mood === 'worried' ? (
          <path d="M29 38c1.5-1.4 4.5-1.4 6 0" stroke="#3B2416" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M29 35c1 1.4 2 1.4 3 0 1 1.4 2 1.4 3 0" stroke="#3B2416" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        )}

        {mood === 'worried' && (
          <g>
            <ellipse cx="25" cy="27.5" rx="5.5" ry="4.5" fill="#FFF3E2" stroke="#E7A660" strokeWidth="1" />
            <ellipse cx="39" cy="27.5" rx="5.5" ry="4.5" fill="#FFF3E2" stroke="#E7A660" strokeWidth="1" />
          </g>
        )}
      </g>

      {collar && (
        <g>
          <path d="M21 42c7 4 15 4 22 0" stroke="#7C5CFC" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="46" r="2.6" fill="#F7C54C" stroke="#E0A526" strokeWidth=".8" />
        </g>
      )}

      {bone && (
        <g className="mochi-bone-toy">
          <rect x="21" y="36.5" width="22" height="4.5" rx="2.2" fill="#FFF8EC" stroke="#D9B98C" strokeWidth="1" />
          <circle cx="21" cy="36.5" r="3" fill="#FFF8EC" stroke="#D9B98C" strokeWidth="1" />
          <circle cx="21" cy="41" r="3" fill="#FFF8EC" stroke="#D9B98C" strokeWidth="1" />
          <circle cx="43" cy="36.5" r="3" fill="#FFF8EC" stroke="#D9B98C" strokeWidth="1" />
          <circle cx="43" cy="41" r="3" fill="#FFF8EC" stroke="#D9B98C" strokeWidth="1" />
          <rect x="21" y="37" width="22" height="3.6" fill="#FFF8EC" />
        </g>
      )}
      {sleeping && (
        <g className="mochi-zzz" fill="#7C8CF8" fontFamily="Inter, sans-serif" fontWeight="700">
          <text x="50" y="14" fontSize="9">z</text>
          <text x="56" y="7" fontSize="7">z</text>
        </g>
      )}
      {happy && (
        <g className="mochi-sparkle" fill="#F7A63D">
          <path d="M8 10l1.2 3 3 1.2-3 1.2L8 18.4l-1.2-3-3-1.2 3-1.2z" />
          <path d="M56 6l1 2.4 2.4 1-2.4 1L56 13l-1-2.6-2.4-1 2.4-1z" />
        </g>
      )}
    </svg>
  );
}

// Sidebar logo: little Mochi + wordmark + sound and follow toggles.
export function MochiLogo() {
  const [muted, setMutedState] = useState(isMuted());
  const [follow, setFollow] = useState(readFlag(FOLLOW_KEY, true));

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) sounds.pop();
  }
  function toggleFollow() {
    const next = !follow;
    writeFlag(FOLLOW_KEY, next);
    setFollow(next);
    mochi('follow', { on: next });
  }

  const btn = 'rounded-full p-1 transition hover:bg-[#F3F4F6]';
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => mochi('call')}
        title="Call Mochi"
        aria-label="Call Mochi, the Aivora puppy"
        className="mochi mochi-idle h-10 w-10 shrink-0 rounded-full"
      >
        <Puppy />
      </button>
      <span className="text-[21px] font-semibold tracking-tight text-[#1F2937]">Aivora</span>
      <div className="ml-auto flex flex-col">
        <button type="button" onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? 'Turn Mochi sounds on' : 'Turn Mochi sounds off'} title={muted ? 'Sounds off' : 'Sounds on'} className={`${btn} ${muted ? 'text-[#C4C8D8]' : 'text-[#5B5DC1]'}`}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5L6 9H2v6h4l5 4z" />
            {muted ? <path d="M22 9l-6 6 M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7 M19 5a10 10 0 0 1 0 14" />}
          </svg>
        </button>
        <button type="button" onClick={toggleFollow} aria-pressed={follow} aria-label={follow ? 'Mochi follows you. Click to make her stay.' : 'Mochi stays. Click to make her follow you.'} title={follow ? 'Mochi follows you' : 'Mochi stays put'} className={`${btn} ${follow ? 'text-[#5B5DC1]' : 'text-[#C4C8D8]'}`}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <ellipse cx="12" cy="16" rx="5" ry="4" />
            <ellipse cx="6" cy="10" rx="2" ry="2.6" />
            <ellipse cx="10" cy="6.5" rx="2" ry="2.6" />
            <ellipse cx="14" cy="6.5" rx="2" ry="2.6" />
            <ellipse cx="18" cy="10" rx="2" ry="2.6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function MochiBuddy({ tasks = [] }) {
  const [mood, setMood] = useState('idle');
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState(1);
  const [bubble, setBubble] = useState(null);
  const [bubbleRight, setBubbleRight] = useState(false);
  const [isPerched, setIsPerched] = useState(false);

  const wrap = useRef(null);
  const pos = useRef(0);
  const target = useRef(0);
  const speed = useRef(3);
  const follow = useRef(readFlag(FOLLOW_KEY, true));
  const moodRef = useRef(mood);
  moodRef.current = mood;
  const timers = useRef({});
  const clicks = useRef(0);
  const alerted = useRef(false);
  const perched = useRef(false); // true while a task window is open: she sits on top of it
  const yCur = useRef(0);
  const tipsShown = useRef(new Set());

  const overdueTasks = tasks.filter((t) => t.status !== 'done' && getDueState(t).state === 'overdue');
  const overdue = overdueTasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
  const stats = useRef({ overdue, done, inProgress, total: tasks.length });
  stats.current = { overdue, done, inProgress, total: tasks.length };

  const bounds = useCallback(() => {
    const aside = document.querySelector('aside');
    const min = aside ? aside.getBoundingClientRect().right + 8 : 8;
    return { min, max: window.innerWidth - SIZE - 16 };
  }, []);

  const goTo = useCallback(
    (x, fast = false) => {
      const { min, max } = bounds();
      target.current = Math.max(min, Math.min(max, x - SIZE / 2));
      speed.current = fast ? 9 : 3.2;
    },
    [bounds],
  );

  // Run to an element on screen (e.g. the Done card or an overdue task).
  const goToEl = useCallback(
    (el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      goTo(r.left + r.width / 2, true);
    },
    [goTo],
  );

  const say = useCallback((text, ms = 3400) => {
    clearTimeout(timers.current.bubble);
    setBubble(text);
    timers.current.bubble = setTimeout(() => setBubble(null), ms);
  }, []);

  const react = useCallback((next, ms = 1400) => {
    clearTimeout(timers.current.mood);
    setMood(next);
    timers.current.mood = setTimeout(() => setMood('idle'), ms);
  }, []);

  // Start in the middle of the main area.
  useEffect(() => {
    const { min, max } = bounds();
    pos.current = target.current = min + (max - min) * 0.45;
  }, [bounds]);

  // Walking loop: move toward the target a few px per frame.
  useEffect(() => {
    let raf;
    let wasWalking = false;
    const step = () => {
      let yTarget = 0;
      if (perched.current) {
        const dialog = document.querySelector('[role="dialog"]');
        if (dialog) {
          const r = dialog.getBoundingClientRect();
          target.current = r.right - SIZE - 40;
          speed.current = 16;
          const restTop = window.innerHeight - 28 - SIZE;
          yTarget = Math.max(4, r.top - SIZE + 12) - restTop;
        }
      }
      yCur.current += (yTarget - yCur.current) * 0.2;
      const dx = target.current - pos.current;
      const moving = Math.abs(dx) > 2 && moodRef.current !== 'sleep';
      if (moving) {
        pos.current += Math.sign(dx) * Math.min(Math.abs(dx), speed.current);
        setFacing((f) => (Math.sign(dx) !== f ? Math.sign(dx) : f));
      }
      if (moving !== wasWalking) {
        wasWalking = moving;
        setWalking(moving);
      }
      if (wrap.current) {
        wrap.current.style.transform = `translate(${pos.current}px, ${yCur.current}px)`;
        setBubbleRight(pos.current > window.innerWidth / 2);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Follow the cursor (and a dragged task); eyes always watch the cursor.
  useEffect(() => {
    const look = (x, y) => {
      if (!wrap.current) return;
      const cx = pos.current + SIZE / 2;
      const cy = window.innerHeight - 28 - SIZE / 2 + yCur.current;
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.max(1, Math.hypot(dx, dy));
      wrap.current.style.setProperty('--lx', `${(dx / d) * 1.8}px`);
      wrap.current.style.setProperty('--ly', `${(dy / d) * 1.6}px`);
    };
    const onMove = (e) => {
      look(e.clientX, e.clientY);
      if (follow.current && !perched.current && moodRef.current !== 'sleep') goTo(e.clientX);
    };
    const onDrag = (e) => {
      if (!e.clientX) return;
      look(e.clientX, e.clientY);
      if (!perched.current && moodRef.current !== 'sleep') goTo(e.clientX, true);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('dragover', onDrag);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('dragover', onDrag);
    };
  }, [goTo]);

  // Nap after a minute of no clicks or keys. A click on Mochi herself wakes her with a yawn instead.
  const resetNap = useCallback(
    (e) => {
      clearTimeout(timers.current.nap);
      const onHer = e && e.target && e.target.closest && e.target.closest('.mochi-buddy');
      if (moodRef.current === 'sleep' && !onHer) setMood('idle');
      timers.current.nap = setTimeout(() => {
        setMood('sleep');
        say('Zzz... wake me when you ship something.', 3500);
      }, NAP_AFTER_MS);
    },
    [say],
  );

  // First click or key press of the visit: if something is overdue, run to it and sound the alarm.
  // (Browsers block sound until the user interacts, so the alert waits for that moment.)
  const firstInteraction = useCallback(() => {
    if (alerted.current) return;
    alerted.current = true;
    const n = stats.current.overdue;
    if (n > 0) {
      setTimeout(() => {
        if (perched.current) return; // a task window just opened: greet that instead
        goToEl(document.querySelector('li[aria-label*="Overdue"]'));
        react('worried', 2600);
        sounds.uhoh();
        say(`Uh-oh! ${n} ${n === 1 ? 'task is' : 'tasks are'} overdue. Over here!`);
      }, 400);
    }
  }, [goToEl, react, say]);

  useEffect(() => {
    const onAny = (e) => {
      resetNap(e);
      firstInteraction();
    };
    const evs = ['pointerdown', 'keydown'];
    evs.forEach((ev) => window.addEventListener(ev, onAny, { passive: true }));
    resetNap();
    return () => {
      evs.forEach((ev) => window.removeEventListener(ev, onAny));
      clearTimeout(timers.current.nap);
    };
  }, [resetNap, firstInteraction]);

  // Introduce herself on the very first visit; later visits get the silent overdue warning.
  useEffect(() => {
    const t = setTimeout(() => {
      if (!readFlag(MET_KEY, false)) {
        writeFlag(MET_KEY, true);
        react('happy', 1600);
        say("Hi, I'm Mochi! I'll follow you around the board. Pet me anytime.", 5000);
      } else if (stats.current.overdue > 0) {
        react('worried', 2600);
        say(`Psst... ${stats.current.overdue} overdue ${stats.current.overdue === 1 ? 'task' : 'tasks'}.`);
      }
    }, 900);
    return () => clearTimeout(t);
  }, [react, say]);

  // Inside a task window: tips when a field gets focus (once each), tail wag while typing.
  useEffect(() => {
    const TIPS = {
      'f-title': "Keep it short, like 'Fix login bug'.",
      'f-due': "Pick a date and I'll warn you before it's late.",
      'f-time': 'The time puts this task in the calendar.',
      'f-context': 'Good context = better AI answers. Start with the Background.',
      'f-tool': 'Which AI is this briefing for?',
      'f-prompt': 'Paste the prompt you tried, then tell me if it worked.',
    };
    const onFocus = (e) => {
      if (!perched.current) return;
      const tip = TIPS[e.target.id];
      if (tip && !tipsShown.current.has(e.target.id)) {
        tipsShown.current.add(e.target.id);
        say(tip, 3600);
      }
    };
    let last = 0;
    const onKey = () => {
      if (!perched.current || moodRef.current === 'jump') return;
      const now = Date.now();
      if (now - last < 500) return;
      last = now;
      react('wag', 700);
    };
    window.addEventListener('focusin', onFocus);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('focusin', onFocus);
      window.removeEventListener('keydown', onKey);
    };
  }, [react, say]);

  // Dashboard events.
  useEffect(
    () =>
      onMochi(({ type, title, label, on, isNew }) => {
        const card = (name) => document.querySelector(`section[aria-label^="${name}"]`);
        if (type === 'modal-open') {
          perched.current = true;
          tipsShown.current = new Set();
          setIsPerched(true);
          react(isNew ? 'curious' : 'happy', 1200);
          sounds.pop();
          say(isNew ? 'Ooh, a new task! What should we fetch?' : `Let's look at "${title}".`, 2600);
        } else if (type === 'replay-start') {
          perched.current = true;
          tipsShown.current = new Set(['f-title', 'f-due', 'f-time', 'f-context', 'f-tool', 'f-prompt']);
          setIsPerched(true);
          react('happy', 1200);
          sounds.pop();
          say('Rewinding your vibe! Grab some popcorn.', 2600);
        } else if (type === 'replay-ship') {
          react('jump', 700);
          sounds.pop();
        } else if (type === 'replay-end') {
          react('happy', 1800);
          sounds.happy();
          say("That's your story so far. Good human!", 3200);
        } else if (type === 'replay-close') {
          if (!perched.current) return;
          perched.current = false;
          setIsPerched(false);
          speed.current = 9;
        } else if (type === 'modal-close') {
          if (!perched.current) return;
          perched.current = false;
          setIsPerched(false);
          speed.current = 9;
        } else if (type === 'follow') {
          follow.current = on;
          say(on ? "Yay! I'll follow you." : "Okay, I'll stay right here.", 2200);
          react(on ? 'happy' : 'idle', 1000);
        } else if (type === 'call') {
          goTo(window.innerWidth * 0.35, true);
          sounds.bark();
          react('jump', 900);
          say('You called? Woof!', 2000);
        } else if (type === 'done') {
          goToEl(card('Done'));
          react('jump', 1600);
          sounds.happy();
          say(title ? `Woohoo! "${title}" shipped!` : 'Woohoo! Task shipped!');
        } else if (type === 'moved') {
          goToEl(card(label));
          react('wag', 900);
          sounds.pop();
          say(`Fetched it to ${label}.`, 2000);
        } else if (type === 'created') {
          react('curious', 1400);
          sounds.pop();
          say('Ooh, a new task to fetch!');
        } else if (type === 'copied') {
          react('happy', 1200);
          sounds.pop();
          say('Context copied. Go ask your AI!');
        } else if (type === 'copy-failed') {
          react('sad', 1600);
          sounds.whine();
          say("Oops, I couldn't copy that. Please try again.");
        } else if (type === 'bone') {
          react('bone', 2600);
          sounds.happy();
          say(`A bone for you! That prompt scores ${title}. Good human!`, 3200);
        } else if (type === 'scoreboard') {
          react('happy', 1400);
          sounds.pop();
          say(`${label} is top dog with ${title}! Click a row to see its prompts.`, 3600);
        } else if (type === 'visitor') {
          react('curious', 1400);
          sounds.bark();
          say(`Woof! ${label} just joined the board.`, 3000);
        } else if (type === 'handoff') {
          react('wag', 900);
          sounds.pop();
          say(`Handed off to ${label}.`, 2200);
        } else if (type === 'worked') {
          react('jump', 1400);
          sounds.happy();
          say('That prompt worked. Good human!');
        } else if (type === 'failed') {
          react('sad', 1600);
          sounds.whine();
          say("Prompt didn't work. Try adding more context?");
        } else if (type === 'deleted') {
          react('sad', 1600);
          sounds.whine();
          say('Bye bye, task.', 2000);
        } else if (type === 'overdue') {
          react('worried', 2400);
          sounds.uhoh();
          say(title ? `Uh-oh, "${title}" is already overdue!` : 'Uh-oh, that one is overdue!');
        } else if (type === 'urgent') {
          react('wag', 1400);
          sounds.hurry();
          say(title ? `Hurry! "${title}" is ${label}.` : 'Hurry, this one is due soon!');
        }
      }),
    [goTo, goToEl, react, say],
  );

  function handleClick() {
    if (mood === 'sleep') {
      sounds.yawn();
      react('happy', 1200);
      say("*yawn* I'm awake! Did I miss anything?");
      return;
    }
    const s = stats.current;
    const lines = [
      s.overdue > 0 ? `${s.overdue} overdue ${s.overdue === 1 ? 'task' : 'tasks'}. Let's fetch ${s.overdue === 1 ? 'it' : 'them'}!` : 'Nothing overdue. Good human!',
      `${s.done} of ${s.total} tasks shipped.`,
      s.inProgress > 0 ? `${s.inProgress} in progress. You got this!` : 'Nothing in progress. Drag a task over!',
      'Tip: drag a task and I run along with it.',
      'Pet me again, I like it.',
    ];
    if (s.overdue > 0 && clicks.current % lines.length === 0) {
      sounds.uhoh();
      react('worried', 1600);
    } else {
      sounds.bark();
      react('jump', 900);
    }
    say(lines[clicks.current % lines.length]);
    clicks.current += 1;
  }

  return (
    <div ref={wrap} className={`pointer-events-none fixed bottom-7 left-0 ${isPerched ? 'z-[60]' : 'z-40'}`} style={{ width: SIZE }}>
      <div aria-live="polite" className="sr-only">
        {bubble ? `Mochi says: ${bubble}` : ''}
      </div>
      {bubble && (
        <div
          aria-hidden="true"
          className={`mochi-bubble absolute w-[210px] rounded-2xl bg-[#1F2937] px-3 py-2 text-white shadow-lg ${
            isPerched
              ? 'top-2 right-[calc(100%+10px)] rounded-tr-sm'
              : `bottom-[calc(100%+8px)] ${bubbleRight ? 'right-0 rounded-br-sm' : 'left-0 rounded-bl-sm'}`
          }`}
        >
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#F7C54C]">Mochi</span>
          <span className="block text-[12.5px] font-medium leading-snug">{bubble}</span>
          {isPerched ? (
            <span className="absolute -right-1.5 top-4 h-3 w-3 rotate-45 bg-[#1F2937]" />
          ) : (
            <span className={`absolute -bottom-1.5 h-3 w-3 rotate-45 bg-[#1F2937] ${bubbleRight ? 'right-6' : 'left-6'}`} />
          )}
        </div>
      )}
      <button
        type="button"
        onClick={handleClick}
        aria-label="Mochi the puppy. Click to pet her."
        title="Pet Mochi"
        className={`mochi mochi-buddy mochi-${mood} ${walking ? 'mochi-walking' : ''} pointer-events-auto relative block rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B5DC1]`}
        style={{ width: SIZE, height: SIZE }}
      >
        <span className="block h-full w-full" style={{ transform: `scaleX(${facing})` }}>
          <Puppy mood={mood} collar />
        </span>
        <span className={`pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5B5DC1] shadow-[0_4px_10px_-4px_rgba(80,80,160,0.5)] transition-opacity ${isPerched ? 'opacity-0' : ''}`}>
          Mochi
        </span>
      </button>
    </div>
  );
}
