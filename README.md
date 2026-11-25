# Soft Keys — developer portfolio

A four-page personal portfolio (Home, About, Portfolio, Contact) built with React, TypeScript, Vite and Tailwind CSS v4. The visual idea is pastel mechanical-keyboard culture: a pressable 3D macro pad in the hero, keycap buttons, a skills "keyboard" and a git-graph learning journey.

## Make it yours

All content is sample data and lives in three files:

| File | What's in it |
| --- | --- |
| `src/data/profile.ts` | Name, role, location, email, social links, "now" ticker |
| `src/data/projects.ts` | Projects: text, stack, repo link, optional live link / embedded demo |
| `src/data/about.ts` | Learning journey (git graph), skills, spec sheet, interests |

Name, email, GitHub, Instagram and WhatsApp details live in `src/data/profile.ts`.
The About portrait is `public/images/profile-portrait.jpg` (portrait, ideally 3:4) — replace that file to change it.

### Contact form

There is no backend. By default a valid submission opens a ready-to-send draft in the visitor's email app (`mailto:`). To send from the page instead, set `CONTACT_ENDPOINT` in `src/lib/contact.ts` to any service that accepts a JSON `POST` (Formspree, Basin, your own function). The form switches over automatically and shows a "sent" confirmation.

## Structure

```
src/
  App.tsx              Shell: providers, layout, global shortcuts, route → page
  index.css            Design tokens (light "milk lilac" / dark "blackberry"), keycap + cursor styles
  data/                Sample content (see above)
  lib/
    router.tsx         Hash router + page-transition state + <Link>
    theme.tsx          Theme state; circular reveal via the View Transitions API
    shortcuts.tsx      On/off preference for single-key shortcuts
    pad.ts             3D pad key layout, colourways, press events
    contact.ts         Validation + send logic for the contact form
    palette.ts         Accent colours shared by CSS, canvas and WebGL
  components/          Reusable UI: MacroPad (three.js), Dock, Cursor, DotField,
                       Tilt, Magnetic, Reveal, GitGraph, SkillBoard, ProjectArt, demos/…
  pages/               Home, About, Portfolio, ProjectDetail, Contact, NotFound
```

Routing is hash-based (`#/about`, `#/portfolio/drift`) because the build is a single static HTML file; every page and project is still deep-linkable.

## Interaction notes

- **Keyboard shortcuts:** `1`–`4` switch pages and `T` flips the theme everywhere; on Home, `S` swaps the keycap colourway and `Enter` opens the projects. They can be turned off in the footer.
- **Reduced motion:** with `prefers-reduced-motion`, page transitions, the custom cursor, tilt, magnetic and idle 3D motion are disabled, and the Drift demo starts paused.
- **Performance:** the WebGL loop and the Drift sketch pause when off-screen or when the tab is hidden; the background dot field only redraws while the pointer moves.
- **No WebGL:** the macro pad falls back to the same keys as ordinary buttons.

## Scripts

```
npm run dev      # local dev server
npm run build    # production build → dist/index.html
```
