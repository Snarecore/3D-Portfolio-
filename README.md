# Majba’s Island

Kazi Ziaur Rahman Majba’s portfolio runs independently of the Laravel project. It uses Next.js, React, TypeScript, Tailwind CSS and Three.js. The fonts, project artwork, CV and island geometry are local.

## Run locally

Open this folder in VS Code. Use Node.js 24 and run the following in its PowerShell terminal.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the portfolio](http://127.0.0.1:3210) or [the island](http://127.0.0.1:3210/world). This workspace already has dependencies installed. Use `npm.cmd ci` for a fresh checkout.

The introduction plays once per tab. Use **Replay intro** in the home footer to see it again. Reduced motion skips the intro. Choose **Read** for the pages or **Explore** for the game.

## Explore

| Action | Control |
| --- | --- |
| Rotate and zoom | Drag and scroll, or use the zoom buttons |
| Open a project | Select a pin or press 1 through 9, then use 0 for Fashion Time |
| Move | WASD, arrows or the touch pad |
| Jump and run | Space and Shift |
| Fly or land | F |
| Open a nearby project | E |
| Map | M |
| Back | Esc |

In **Ring run**, follow the orange arrow through all six rings. Hold Shift or Boost to move faster. The browser saves your fastest time and project visits locally.

## Edit content

- `content.ts` contains contact information, skills, project notes and map locations.
- `data/projects.json` and `data/experience.json` use the React portfolio records. Experience summaries and tags appear on the landing page. The tags and `data/skills.json` come from Terminal Pro.
- `components/Home.tsx` selects featured projects by title and renders the other projects automatically. Keep the featured titles and the keys in `content.ts` in sync with the project records. `components/Postcard.tsx` draws the island landmarks, and `app/home.css` styles the landing page.
- `public/projects/` holds original artwork. `public/majba.png` is the profile image. `public/majba-cv.pdf` is the original résumé.
- `public/screens/<project-slug>/` contains WebP screenshots from each live demo. Add their filenames without extensions and captions to `data/screenshots.json`. The first screen is the project cover. Only the public sign-in page of Fashion Time Admin is included.
- `components/Demo.tsx` contains interactive illustrations using sample data. These never submit forms or contact project services.
- `components/island.ts` creates the scenery. `components/engine.ts` controls rendering, motion and the ring course. `components/World.tsx` handles overlays, input and audio.
- `app/[[...route]]/page.tsx` assembles the public pages. The CSS under `app/` controls the page layout, intro and 3D view.

## Verify

Run `npm.cmd run check` and `npm.cmd run build`. Stop the development server before running `npm.cmd start` on the same port.

## Before publishing

The CV contains third-party reference contacts. Confirm that the résumé is suitable for public sharing. Verify the current employer, phone number, demo URLs and GitHub links. No analytics, session recording or WhatsApp integration is enabled. The website is configured for local preview.
