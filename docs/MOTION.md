# Motion

How LAND IT. moves. Inspired by the motion-design rules of a prompt-motion.com reel
(springs with small overshoot, nothing appears from nothing, one subtle camera push,
no glows/particles/shake), adapted to a product marketing site. See ADR-013.

## Principles

- **Reveal, don't pop.** Elements unmask (word-by-word headings), grow (bars, connector
  lines) or sharpen from a light blur while rising. Never a hard fade from nothing.
- **Springs, gently.** `--ease-spring` (`cubic-bezier(0.34, 1.3, 0.64, 1)`) overshoots a
  couple of pixels. `--ease-out-expo` for opacity/blur.
- **Once.** Scroll reveals are one-shot; scrolling back up doesn't replay them.
- **Cheap.** Only `transform`, `opacity`, `filter`. Blur is skipped under 768 px.
- **Respectful.** `prefers-reduced-motion: reduce` disables all choreography and content is
  never hidden. Without JS, nothing is hidden either.

## Building blocks

| What | How |
| --- | --- |
| Load animation | Classes `intro`, `intro-rise`, `intro-words`, `intro-seg`, `intro-row`, `intro-toast`; delay with `style={delay(ms)}` |
| Word-mask heading | Wrap content in `<SplitWords>` inside an element with `intro-words` (load) or `data-reveal="words"` (scroll) |
| Scroll reveal | `data-reveal="up" \| "fade" \| "scale" \| "words" \| "draw" \| "grow"` |
| Staggered children | `data-reveal="stagger"` on the parent (children get `--i`) |
| Pop-in markers | `data-reveal="pops"` on the parent, `data-pop` on each marker |
| Hover spotlight | `data-spotlight` (light) / `data-spotlight="dark"` |
| Value changes on click | Re-key the element and add `value-in` (prices, counters) |
| Segmented controls | Absolutely positioned `seg-indicator` translated to the active option |
| Hero camera push | `hero-push` (scroll-driven `animation-timeline: view()`, ≥768 px, CSS only) |
| Reading progress | `scroll-progress` bar in the header (scroll-driven, CSS only) |

`SectionHeading`, `PageHero` and `CtaBand` already animate, so most new pages get motion for free.

## Runtime

`src/components/motion/motion-runtime.tsx`:

1. `motionBootScript` (inline in `<head>`) sets `<html data-motion="on">` unless reduced
   motion is requested; if the runtime hasn't booted after 3 s it sets `off` so nothing stays hidden.
2. `MotionRuntime` observes `[data-reveal]` on every route change, adds `data-in` on entry and
   `data-settled` once the reveal finishes, after which the element's own hover/press
   transitions (Tailwind utilities) apply without stagger delays.
3. A single rAF-throttled `pointermove` listener feeds `--mx/--my` to `[data-spotlight]` (fine pointers only).

Reveal transition rules in `globals.css` are deliberately **unlayered** so they beat Tailwind
utilities only while an element is revealing.
