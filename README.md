# English Grammar & Vocab (PWA)

An installable, offline-first web app for practising intermediate English grammar and vocabulary. The interface is in Chinese or English.

## Features

- **Grammar:** 31 units in 15 categories. Each unit has explanations, examples you can listen to, and exercises of four types: multiple choice, typed answer, sentence ordering and find-the-mistake. Every answer gets instant feedback and an explanation.
- **Vocabulary:** 19 topics and 228 words, each with part of speech, Chinese meaning, an English definition and an example sentence. Each topic has flashcards, an auto-generated quiz and spelling practice.
- **Spaced repetition:** review cards come back after 1, 3, 7, 14, 30… days, with a daily "due" count.
- **Mistake log:** wrong answers are saved automatically, and redoing them correctly clears them.
- **Placement test:** 25 questions that recommend the units to study.
- **Dictation:** listen to sentences (browser text-to-speech) and type them.
- **Mixed practice and search** across all content.
- **Book reader:** import your own PDF books. They are stored only in the browser (IndexedDB), read offline, and support jump-to-unit and bookmarks. Grammar units link to the matching units of your book.
- **My words:** in the book reader, tap a word to save it with the sentence it came from and an optional meaning. Saved words go into spaced repetition and sync with your account. Pages that are scanned pictures have no text to tap, so words can also be typed in on the My words page.
- **Content packs:** add or replace units and word lists by importing a JSON file (see [docs/content-pack.md](docs/content-pack.md)).
- **Sign in with Google (optional):** sign in from Settings and your progress syncs across your phones and computers through Firebase. The app works the same without signing in and offline.
- **Progress and settings:** streak, per-unit best scores, export/import of progress, dark mode, text size, speech speed and voice.
- **Offline and installable:** a service worker caches everything, and a web app manifest with icons lets you add it to the home screen.

All built-in explanations, examples and exercises are original to this app. No book content is included in this repository. Imported PDFs and content packs never leave the user's device.

## Run locally

No build step. Serve the folder over HTTP (service workers need http/https):

```sh
python3 -m http.server 8080
# open http://localhost:8080
```

## Sign in with Google and progress sync (Firebase)

The Account section in Settings appears once `FIREBASE_CONFIG` in `js/config.js` holds a real Firebase config. Signed-in users' progress (scores, review cards, mistakes, streak, placement result) is saved to Firestore and merged across their devices. Settings such as theme and text size stay per device. Signed out or offline, the app works exactly as before.

To set it up:

1. Go to the [Firebase console](https://console.firebase.google.com/) and create a project (Google Analytics is not needed).
2. **Build > Authentication > Get started > Sign-in method:** enable **Google** and pick a support email.
3. **Authentication > Settings > Authorized domains:** add `bryanwoo988.github.io` (`localhost` is there already).
4. **Build > Firestore Database > Create database:** pick a location (for example `asia-southeast1`, Singapore) and start in **production mode**. Then open **Rules**, replace them with the rules below and **Publish**.
5. **Project settings > General > Your apps:** add a **Web app** (the `</>` icon, no Hosting needed) and copy its `firebaseConfig` values into `js/config.js`. Bump `VERSION` in `sw.js`.

Firestore rules (each person can read and write only their own progress):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

The Firebase config values are public by design; the rules above are what keep each person's data private. The free Spark plan is plenty for this app: one small document per person, read and written a few times per session.

## Deploy

Upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3…). It must be served over HTTPS for installation and offline mode.

When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the update.

## Structure

```
index.html            app shell
css/style.css         styles (light/dark)
js/app.js             router and all screens
js/quiz.js            question engine (mc, fill, order, error, dictation)
js/account.js         Sign in with Google and progress sync (Firebase)
js/config.js          Firebase project config
js/store.js           progress (localStorage) + books/packs (IndexedDB) + spaced repetition
js/content.js         merges built-in content with imported packs
js/reader.js          PDF reader (pdf.js)
js/data/*.js          built-in grammar, vocabulary and placement test
vendor/pdfjs/         pdf.js 4.10 (Apache-2.0)
vendor/firebase/      Firebase JS SDK 13.5 auth + Firestore Lite, one file (Apache-2.0)
sw.js                 service worker
docs/                 content pack format + sample pack
```
