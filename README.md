# Command — Personal Operating System

A single instrument panel for every project, goal, and hour you have.
No login yet — everything is saved in your browser (localStorage), scoped
per-device. See "Adding login later" below for the upgrade path.

## What's inside

- **Sidebar** — jump between Today, Weekly Planning, Capacity, and every project
- **Projects** — goals with checkboxes, task lists, progress stats
- **Scheduler** — "Find best available slot" scans your day and either
  suggests a free block or tells you none exists
- **Conflict detection** — manually pick a time that overlaps an existing
  task and it's blocked with the exact overlap shown
- **Capacity** — define fixed daily commitments (office, sleep, gym…) so
  free-hour math reflects reality, not wishful thinking
- **Weekly Planning** — planned vs completed hours, completion %, and a
  simple pattern check (e.g. a weekday you consistently under-deliver on)
- **Quick capture** — jot a note against *any* project without leaving
  the one you're working in; review and convert to a task later

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy (GitHub → Vercel)

1. Push this folder to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. Go to vercel.com, sign in with GitHub, click **Add New → Project**,
   and import the repo.
3. Leave all settings on default (Vercel auto-detects Next.js) and click
   **Deploy**.
4. You'll get a live URL like `your-project.vercel.app` in about a minute.

No environment variables are needed for this version — there's no backend yet.

## Adding login later (Phase 2)

The whole app reads and writes through **`lib/dataService.js`**. When you're
ready to add Google login + a real database:

1. Create a Supabase project, enable Google auth under
   Authentication → Providers.
2. Create tables mirroring the shapes already used here: `projects`,
   `tasks`, `comments`, `capacity_blocks`.
3. Swap the function bodies inside `lib/dataService.js` from
   `localStorage` calls to Supabase queries. Keep the function names and
   return shapes the same.
4. Nothing in `/app` or `/components` needs to change — they only ever
   call functions from `dataService.js` / the `AppDataContext`.
5. Optional: on first login, read whatever's still in the browser's
   localStorage and push it into the user's new Supabase account once,
   so nobody loses what they already built.

## Notes

- Data lives only in the current browser. Clearing site data / cache
  will erase it. There's no cross-device sync until Phase 2.
- Capacity math treats fixed commitments as consuming hours off a 24h
  day; the scheduler additionally checks against already-scheduled
  tasks with explicit start/end times.
