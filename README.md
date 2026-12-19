# Majba’s Island

Kazi Ziaur Rahman Majba’s portfolio runs independently of the Laravel project. It uses Next.js, React, TypeScript, Tailwind CSS and Three.js. The fonts, project artwork, CV and island geometry are local.

## Run locally

Open this folder in VS Code. Use Node.js 24 and run the following in its PowerShell terminal.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the portfolio](http://127.0.0.1:3210) or [the island](http://127.0.0.1:3210/world). This workspace already has dependencies installed. Use `npm.cmd ci` for a fresh checkout.

The homepage opens directly on Majba’s introduction. Use **View intro** in the footer to open the optional chooser. Choose **Read** for the pages or **Explore** for the game.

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
- `data/experience.json` supplies the homepage, full experience page and island view. Keep employers and roles in newest-first order. Use `YYYY-MM` for months and `null` as the end date for a current role.
- `data/projects.json` contains project records and `data/skills.json` lists technologies and tools.
- `components/Home.tsx` selects featured projects by title and renders the other projects automatically. Keep the featured titles and the keys in `content.ts` in sync with the project records. `components/Postcard.tsx` draws the island landmarks, and `app/home.css` styles the landing page.
- `public/projects/` holds original artwork. `public/majba.png` is the profile image. `public/majba-cv.pdf` is the original résumé.
- `public/screens/<project-slug>/` contains WebP screenshots from each live demo. Add their filenames without extensions and captions to `data/screenshots.json`. The first screen is the project cover. Only the public sign-in page of Fashion Time Admin is included.
- `components/Demo.tsx` contains interactive illustrations using sample data. These never submit forms or contact project services.
- `components/island.ts` creates the scenery. `components/engine.ts` controls rendering, motion and the ring course. `components/World.tsx` handles overlays, input and audio.
- `app/[[...route]]/page.tsx` assembles the public pages. The CSS under `app/` controls the page layout, intro and 3D view.

## Verify

Run `npm.cmd test`, `npm.cmd run check` and `npm.cmd run build`. Run `npm.cmd run check:seo` after a production build to verify the generated HTML, structured data, robots file and sitemap. Stop the development server before running `npm.cmd start` on the same port.

## Search visibility

- `app/seo.ts` defines the canonical domain, page metadata and structured data. Edit the `searchDescription` field in `data/projects.json` for individual project summaries. The social preview is available locally at [portfolio-card.png](http://127.0.0.1:3210/portfolio-card.png).
- The sitemap lists the main pages and project details. Filter views and the privacy page use `noindex`. The CV is publicly downloadable and has an `X-Robots-Tag: noindex` header. Vercel preview builds also use `noindex`.
- For HTML tag verification in [Google Search Console](https://search.google.com/search-console), add the URL-prefix property `https://kazi-ziaur-rahman-majba.vercel.app/`. Set `GOOGLE_SITE_VERIFICATION` in the production build environment to the tag’s content value only. Keep it set after verification.
- After deploying, confirm that `/robots.txt` and `/sitemap.xml` return HTTP 200 on the public domain. Verify ownership, submit `sitemap.xml`, then use URL Inspection on the homepage and `/about`. Check the Performance report for searches containing “Majba” or “Ziaur Rahman” and link the portfolio from the matching GitHub and LinkedIn profiles.

## Before publishing

The CV contains third-party reference contacts. Confirm that the résumé is suitable for public sharing. Verify the current employer, phone number, demo URLs and GitHub links. No analytics, session recording or WhatsApp integration is enabled. The website is configured for local preview.
