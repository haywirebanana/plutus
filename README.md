# Plutus

A gamified, Canada-first course on personal finance and accounting: a skill tree of seven branches, short visual quests, mini-games and boss quizzes.

**Live site:** https://haywirebanana.github.io/plutus/

## How it's built

- Plain HTML, CSS and JavaScript modules. No build step: open `index.html` through any static server.
- `js/curriculum.js` is the skill tree. `js/lessons/` holds one file per module.
- Progress saves in the browser (localStorage). With Supabase configured, signing in with an email link syncs it across devices.
- Every push to `main` deploys to GitHub Pages via `.github/workflows/pages.yml`.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Turning on cloud sync (Supabase)

1. Create a Supabase project.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. In **Authentication > URL Configuration**, set Site URL to `https://haywirebanana.github.io/plutus/` and add the same URL under Redirect URLs (plus `http://localhost:8000/` for local testing).
4. Put the project URL and anon (public) key into `js/config.js`.

The anon key is designed to be public; row-level security in `schema.sql` keeps each person's progress private.
