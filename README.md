# RNVJC — Maison

A premium, minimalist luxury brand website. Static, dependency-free, and built
to feel like printed matter: bone paper, hairline rules, a single restrained
gold, and a great deal of white space.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Landing — hero wordmark, manifesto, selected works, savoir-faire, house figures, bespoke, journal |
| `collection.html` | The nine-piece register, filterable by category |
| `atelier.html` | The room, a short history, the four house principles, the register |
| `contact.html` | Appointment enquiry form, salon details, visitor notes |

## Structure

```
index.html · collection.html · atelier.html · contact.html
assets/
  css/main.css   design tokens, layout, components, motion
  js/main.js     reveal, header, menu, marquee, counters, filters, forms, cursor
```

No build step, no framework, no npm dependencies. Open any HTML file directly,
or serve the folder:

```bash
python3 -m http.server 8000
```

## Design system

Everything is driven by custom properties at the top of `assets/css/main.css`:

- **Palette** — `--paper` / `--bone` ground, `--ink` type, `--noir` bands, and
  `--gold` used only for accents and small marks.
- **Type** — Cormorant Garamond for display, Inter for interface text, on a
  fluid `clamp()` scale (`--t-hero` … `--t-micro`).
- **Rhythm** — `--gutter`, `--section` and `--maxw` set every margin, so
  changing one value re-proportions the whole site.

To rebrand, change the wordmark text and the tokens; nothing else assumes the
name.

## Behaviour

- Scroll reveals via `IntersectionObserver`, staggered with a `--d` delay.
- Header condenses on scroll and retracts when scrolling down.
- Full-screen menu overlay with a clip-path wipe, Escape to close, scroll lock.
- Category filters on the collection, with `aria-pressed` state.
- Client-side form validation with inline messages; the form is static and has
  no backend — wire the submit handler in `assets/js/main.js` to a form service
  or endpoint when one exists.
- Everything degrades: content stays visible without JavaScript, all motion
  stops under `prefers-reduced-motion`, and the custom cursor is desktop-only.

## Imagery

Product visuals are inline SVG line drawings rather than photography, so the
site ships with no external image assets. Replacing them with photographs is a
matter of swapping the `<svg class="piece__art">` block for an `<img>`; the
frame already sets a 3:4 ratio and hover behaviour.

## Publishing

The site is plain static files at the repository root, so GitHub Pages can serve
it as-is: **Settings → Pages → Deploy from a branch**, then pick the branch and
the `/ (root)` folder.
