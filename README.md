# WhileTrueTech website

Next.js (App Router), Tailwind CSS, GSAP, Lenis and three.js. The page is fully static.

```powershell
npm install
npm run dev
```

`npm run build` then `npm start` for production. `npm test` checks the terminal, snake and map logic.

## Before launch

- Set the real inbox in `src/lib/site.ts` (`hello@whiletruetech.example` is a placeholder and cannot receive mail).
- Check the copy: service details, problem steps, process steps and FAQ answers were drafted from a short brief.
- The contact form opens the visitor's email app. Add a form service or an API route to receive messages directly.
- The screens in the hero are concept mock-ups, labelled as such. Swap them for real work when you have it.

## Where things are

| What | File |
| --- | --- |
| Company details, services and terminal files | `src/lib/site.ts` |
| Terminal commands | `src/lib/commands.ts` |
| Floating terminal and its output views | `src/components/Shell.tsx`, `src/components/OutputView.tsx` |
| Hero, showcase screen and mock-ups | `src/components/Hero.tsx`, `Showcase.tsx`, `Screens.tsx` |
| 3D globe | `src/lib/globe-scene.ts` |
| Smooth scrolling and menu jumps | `src/components/SmoothScroll.tsx` |
| Intro animation and logo paths | `src/components/Intro.tsx`, `src/lib/logo.ts` |
| Colours, type and motion | `src/app/globals.css` |

The intro plays once per browser session. Add `?intro` to the address to replay it.
