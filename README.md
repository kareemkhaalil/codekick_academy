# CodeKick Academy (LMS platform)

Website and learning platform for CodeKick Academy, an Arabic coding and languages academy for children: courses, enrollment, student accounts, and live sessions.

## Stack

Next.js 16 (App Router) + TypeScript, Supabase for auth and data, LiveKit for live video sessions, Cloudinary for media, Tailwind CSS, Framer Motion.

## Run it locally

Requires Node.js 20+ and a Supabase project.

```bash
git clone https://github.com/kareemkhaalil/codekick_academy.git
cd codekick_academy
npm install
npm run dev
```

Open http://localhost:3000.

The app needs its Supabase project URL and keys, plus LiveKit and Cloudinary credentials, in `.env.local`. The SQL files in the repo root are the schema and migration scripts for the Supabase database; run them in the Supabase SQL editor before starting the app.

## Layout

| Path | What it is |
| --- | --- |
| `app/` | Next.js routes and pages |
| `components/` | Shared UI |
| `*.sql` | Supabase schema and migration scripts |
| `CodeKick Academy ... .html` | Exported copy of the marketing page |

## Deploy

Standard Next.js deploy on Vercel; set the same environment variables in the project settings.
