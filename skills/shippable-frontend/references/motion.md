# Motion patterns

Native CSS. No animation library, no 3D, no canvas — `program.md § Your rules`.

Read the tier first: **sober** (client sites for regulated professionals) or **expressive** (your own brands, launch landings). The tier sets the budget, the vibe sets the character.

| | Sober | Expressive |
|---|---|---|
| Entrance | ≤400ms, ≤8px travel, opacity-led | ≤600ms, ≤24px, stagger allowed |
| Scroll-linked | one element per page | pinned sections, progress, parallax on images only |
| Loops in view | none: a value strip stands still | marquee or ticker, with a real pause control (WCAG 2.2.2) |
| Signature moment | one, quiet | one, loud |

## The rule that outranks the patterns

**Never hide content behind an animation that may not run.** Default state is visible. The animation removes something (opacity, offset) and puts it back. A `@supports` miss, a disabled JS bundle, a reduced-motion visitor or an unsupported browser must all still read the page. This is why `.reveal { opacity: 0 }` in a stylesheet is a bug and not a pattern.

**Scroll-linked means scrubbed:** progress follows the scrollbar and runs backwards on scroll up. An entrance that plays once when the element arrives is time-based, and is not scroll-linked.

## 1. Entrance on entry — the sober default

Plays once, on a timer, the first time the element enters. CSS cannot start a timed animation on viewport entry, so this is exactly where `IntersectionObserver` earns its place.

```tsx
// Reveal component, after mount
if (el.getBoundingClientRect().top < innerHeight) return;      // already on screen: never hide it
setPhase('pending');                                            // hide below-fold elements only
const io = new IntersectionObserver((entries) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  io.disconnect(); setPhase('shown');
  timer = setTimeout(() => setPhase('idle'), delay + 450);      // hand transitions back afterwards
}, { threshold: 0, rootMargin: '0px 0px -12% 0px' });            // size-independent trigger
```

```css
.reveal--pending { opacity: 0; transform: translateY(8px) }
.reveal--shown   { transition: opacity 400ms var(--ease-out), transform 400ms var(--ease-out);
                   transition-delay: var(--reveal-delay, 0ms) }
```

The server HTML hides nothing, so a blocked bundle, JavaScript off and reduced motion all read the page. Verified on a client site with every JS chunk aborted: 0 of 13 reveals hidden, no flicker above the fold. Stagger works here with a plain `transition-delay`, because it is time-based. (use #14)

## 1b. Scroll-linked reveal — expressive tier only

```css
.reveal {}                                   /* visible by default, on purpose */

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: reveal-in linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 60%;   /* done well before it is centred */
    }
  }
}
@keyframes reveal-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
```

No JS and no hydration cost, but it is scrubbed, so it spends the page's scroll-linked slot. On a sober page that slot usually belongs to a progress line, not to a reveal: use pattern 1 there.

## 2. Stagger

`animation-delay` is **ignored** on scroll-driven animations. Two different tools:

```jsx
{items.map((it, i) => <li key={it.id} style={{ '--i': i }}>…</li>)}
```

```css
/* load-time sequence: delay works */
.hero > * { animation: reveal-in 420ms var(--ease-out) both; animation-delay: calc(var(--i) * 70ms) }

/* scroll-driven: stagger by shifting the range, not the delay */
.card { animation-range: entry calc(var(--i) * 4%) entry calc(50% + var(--i) * 4%) }
```

Cap the stagger at ~6 items: past that the last card arrives after the reader does.

## 3. Scroll progress

```css
.progress__fill {
  transform: scaleX(0); transform-origin: left;
  animation: progress linear both;
  animation-timeline: scroll(root block);
}
@keyframes progress { to { transform: scaleX(1) } }
```

Replaces a scroll listener and a `useState` per frame. To follow a section rather than the page, animate the element against its own position: `animation-timeline: view(); animation-range: cover 18% cover 60%` fills it while its row travels from ~82% to ~40% of the viewport. `view()` always tracks the animated element itself; following a *different* element needs a named `view-timeline` on it plus `timeline-scope`. (use #14)

## 4. Pinned section

```css
.pin { min-height: 220vh }                     /* the scroll runway */
.pin__stage { position: sticky; top: var(--header-h); height: calc(100dvh - var(--header-h)) }
```

Expressive tier only. On a sober site a pinned section reads as a landing page trick.

⚠️ A `backdrop-filter` ancestor becomes the containing block for `position: fixed` children — the header/drawer trap already documented in `SKILL.md`. `sticky` is unaffected.

## 5. Hover that moves

```css
.card { transition: transform var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out) }
@media (prefers-reduced-motion: no-preference) { .card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md) } }
```

Movement plus a shadow change reads as alive; a colour change alone reads as a link. `transform` and `opacity` only — animating `top`, `height` or `width` forces layout on every frame.

## 6. Entrance sequence

One sequence, on the hero, on first paint. Eyebrow → headline → sub → CTA at 70ms apart, using pattern 2's load-time form. Everything below the fold uses pattern 1 instead. Two competing entrance systems on one page is the most common way this looks amateur.

## 7. Marquee

```css
.marquee__track { display: flex; width: max-content; animation: marquee 28s linear infinite }
.marquee:hover .marquee__track { animation-play-state: paused }
@keyframes marquee { to { transform: translateX(-50%) } }
@media (prefers-reduced-motion: reduce) { .marquee__track { animation: none } }
```

Duplicate the content exactly once inside the track, mark the copy `aria-hidden`. Expressive tier only, and never with hover as the only pause: anything that moves on its own for more than 5 seconds needs a pause that keyboard and touch can reach (WCAG 2.2.2), and `aria-hidden` does not exempt visual motion. On a sober site the same strip stands still. (use #14)

## 8. Page transitions

```css
@view-transition { navigation: auto }
```

Full-page navigations only. Next.js client-side routing needs `document.startViewTransition` wired into the router, which is rarely worth it — if the design depends on a shared element across routes, say so in the report instead of half-building it.

## Gotchas paid for already

- **Counter with SSR** — server-render the *final* value, reset to zero inside `useEffect` before observing, and skip the reset when the element is already in view. Otherwise the number renders 28, snaps to 0, and counts back up while the reader watches. (use #13) On a sober site skip the counter altogether: the number is the proof, and a 1.3s count performs. (use #14)
- **The `.js` class trap** — an inline script adds `html.js` and CSS hides `.reveal` under it. The inline script runs even when the React bundle fails, so the page stays invisible. Let the component that reveals also do the hiding (pattern 1); deleting the script also deletes the `suppressHydrationWarning` it forced onto `<html>`. (use #14)
- **A fade transition that never leaves masks the element's own.** A lingering `transition: opacity, transform` on a card or row overrides its hover rules: on a client site hovers ran at the fade's 700ms plus up to 240ms of stagger delay, and a hover animating `padding` stayed hidden until the reveal was fixed. Drop the fade transition when it ends. (use #14)
- **Screenshots that jump to the bottom** skip every element in between, so with pattern 1 they stay pending and render blank. Walk the page in viewport-sized steps before capturing. (use #14)
- **Print and save-to-PDF** — pattern 1's pending state survives into print for everything the reader never scrolled to: a client site printed 13 blank sections on the home and 17 on a service page. Add `@media print { .reveal--pending { opacity: 1 !important; transform: none !important } }`. (use #14)
- **Verification** — `SKILL.md` step 5. Two captures plus a reduced-motion pass. Motion that only exists in the stylesheet is not verified, and `design-critic` measures the same thing independently.
