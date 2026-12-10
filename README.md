# Plutus

A gamified, Canada-first course on personal finance and accounting: a skill tree of seven branches, short visual quests, mini-games and boss quizzes.

**Live site:** https://haywirebanana.github.io/plutus/

## How it's built

- Plain HTML, CSS and JavaScript modules. No build step: open `index.html` through any static server.
- `js/curriculum.js` is the skill tree. `js/lessons/` holds one file per module.
- Progress saves in the browser (localStorage). With Firebase configured, signing in with Google syncs it across devices (Firestore).
- Every push to `main` deploys to GitHub Pages via `.github/workflows/pages.yml`.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
## Turning on cloud sync (Firebase, free Spark plan)

1. In the [Firebase console](https://console.firebase.google.com/), create a project (Google Analytics is optional).
2. **Build > Authentication > Get started > Sign-in method:** enable **Google**.
3. **Authentication > Settings > Authorized domains:** add `haywirebanana.github.io` (`localhost` is there by default).
4. **Build > Firestore Database > Create database:** production mode, region `northamerica-northeast2` (Toronto) or any near you.
5. **Firestore > Rules:** paste `firestore.rules` from this repo and Publish.
6. **Project settings > Your apps > Web (`</>`):** register an app (no Hosting needed) and copy the `firebaseConfig` values into `js/config.js`.

The web config is designed to be public; `firestore.rules` lets each signed-in person read and write only `progress/{their uid}`.
