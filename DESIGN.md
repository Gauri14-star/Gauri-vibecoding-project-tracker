# Vibecoding Project Tracker: Design

**Status:** Design system for VibeBoard. Complete.

## 1. Mood / vibe

Calm, futuristic and readable: frosted light-glass panels floating over a soft pastel aurora, with deep teal accents that meet WCAG AA contrast.

Visual references: Apple visionOS glass, Linear, Arc browser

Anti-references: busy Jira dashboards, low-contrast dark themes, neon gaming RGB

## 2. Color palette

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#0E7490` | Deep teal: "+" button, focus rings, Copy Context |
| `brand-accent` | `#047857` | Emerald: success states, gradient end, filled deliverables |
| `surface-page` | `#EEF3F8` | Cool light page background under the aurora |
| `surface-card` | `#FFFFFF` | White frosted glass (60-94% opacity) |
| `text-primary` | `#0F172A` | Body text (17:1 contrast on white) |
| `text-muted` | `#475569` | Captions, dates, counts (7.5:1 on white) |

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#0369A1` | Cards tagged `feature` (blue edge + sparkle icon + text label) |
| `type-bug` | `#BE123C` | Cards tagged `bug` (rose edge + bug icon + text label) |

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#047857` | More than 2 days out |
| `due-warning` | `#B45309` | Less than 24 hours |
| `due-overdue` | `#B91C1C` | Past due |
| `due-neutral` | `#475569` | Done (overrides date) |

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | Space Grotesk | Geometric and techy, gives the board a futuristic personality. |
| Body | Inter | Very readable at small sizes on light glass. |
| Monospace (tags, badges, code) | JetBrains Mono | Terminal feel for labels, counters and the Context prompt field. |

Sizes: page title 30px bold; section labels 12px mono uppercase with wide tracking; card title 15px semibold; body 14px regular; caption 11px mono muted.

## 4. Component principles

- **Cards:** Frosted white glass with a 1px white border, a thin left edge in the task-type color, and a soft radial tint in the corner for the due state. Every state also has a text label, so color is never the only signal. Cards lift on hover and are keyboard focusable.
- **Buttons:** The primary button is a teal-to-emerald gradient with white text (AA contrast); secondary buttons are outlined; every control has a 3px teal focus ring for keyboard users.
- **Modal:** Near-opaque white glass over a blurred backdrop, max 560px wide, labelled fields, closes with Escape, Save on the right and Delete in rose on the left.
- **Empty states:** A short friendly mono sentence inside a dashed glass outline instead of a blank column.
- **Drag affordance (if used):** The card lifts with a stronger glow and the target column lights up with a cyan border.

## 5. Voice / microcopy

| Where | Text |
|---|---|
| "+" button label | + New vibe task |
| Empty column placeholder | Nothing here yet. Your next idea goes here. |
| Toast after "Copy as Prompt Context" | Context copied! Paste it into your AI chat. |
| Confirm-delete message | Delete this task? This can't be undone. |
| Handoff toast (M7 `task-owner`) | Handed off to {name}. |

## 6. Logo / wordmark

- **Product name:** VibeBoard
- **Wordmark style:** "Vibe" in Space Grotesk bold with a teal-to-emerald gradient, plus "Board" in solid text-primary, next to a sparkle mark in a glass tile.

## 7. Out of scope (this hackathon)

No dark mode toggle (light only), no multiple themes, no heavy animations beyond the slow aurora drift, toast fade and hover lift (all switched off for users with reduced-motion settings), no custom icon set.
