# Brand & design system

![Brand sheet](images/brand-sheet.png)

## Wordmark
`LAND IT.` set in Geist SemiBold, tracking −0.055em. The **square period** — “the landing marker” — is the signature element.

| Variant | File | Use |
| --- | --- | --- |
| Primary horizontal | `public/brand/landit-logo.svg` | Light backgrounds |
| On dark | `public/brand/landit-logo-on-dark.svg` | Dark backgrounds — period in Electric Green |
| Dark background (with fill) | `public/brand/landit-logo-dark.svg` | Social, avatars, presentations |
| Monochrome | `landit-logo-mono.svg`, `landit-logo-white.svg` | Single-color contexts, print, partner co-branding |
| Compact mark | `public/brand/landit-mark.svg`, `landit-mark-inverted.svg` | App icon, favicon (`src/app/icon.svg`), small spaces |

In code use `<Wordmark tone="ink|white" period="auto|accent|mono" />` and `<LogoMark />` from `src/components/brand/logo.tsx`.

Rules: on light surfaces the period is ink; on dark surfaces it is green. Never recolor letters, add effects, or place the green period on white (insufficient contrast). Clear space = height of the period × 2.

## Color

| Token | Hex | Role |
| --- | --- | --- |
| `ink` | #111111 | Text, primary buttons, dark sections |
| `paper` | #FFFFFF | Base background |
| `mist` | #F5F5F5 | Subtle surfaces (`mist-2` #FAFAFA) |
| `slate` | #64748B | Secondary text (`slate-2` #94A3B8 for de-emphasis) |
| `line` | #E5E7EB | Borders (`line-2` #EEF0F2 for inner dividers) |
| `accent` | #B7F36B | Electric Green — **sparingly**: brand period, CTA on dark, live/active indicators, text selection |

Semantic: success/warning/danger/info use Tailwind green/amber/red/blue 50–800 pairs, only for status.

## Typography
Geist Sans for everything, Geist Mono for eyebrows, references and figures. Fluid scale tokens: `text-display`, `text-h1`, `text-h2`, `text-h3` with tight negative tracking at large sizes. Headlines pair an ink clause with a `slate-2` clause for editorial rhythm.

## Transparency language
Every process step is labeled with who acts (You · LAND IT. · Professional · Authority) and whether attendance may be required. Use `ActorTag` / `ModeTag` — never invent new label styles.

## Motion
Subtle only: 700ms ease-out fade-up on page heroes, 200ms state transitions, a slow pulse on “live” dots. All motion respects `prefers-reduced-motion`.
