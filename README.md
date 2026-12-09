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
- **Content packs:** add or replace units and word lists by importing a JSON file (see [docs/content-pack.md](docs/content-pack.md)).
- **Progress and settings:** streak, per-unit best scores, export/import of progress, dark mode, text size, speech speed and voice.
- **Offline and installable:** a service worker caches everything, and a web app manifest with icons lets you add it to the home screen.

All built-in explanations, examples and exercises are original to this app. No book content is included in this repository. Imported PDFs and content packs never leave the user's device.

## Run locally

No build step. Serve the folder over HTTP (service workers need http/https):

```sh
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy

Upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3…). It must be served over HTTPS for installation and offline mode.

When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the update.

## Structure

```
index.html            app shell
css/style.css         styles (light/dark)
js/app.js             router and all screens
js/quiz.js            question engine (mc, fill, order, error, dictation)
js/store.js           progress (localStorage) + books/packs (IndexedDB) + spaced repetition
js/content.js         merges built-in content with imported packs
js/reader.js          PDF reader (pdf.js)
js/data/*.js          built-in grammar, vocabulary and placement test
vendor/pdfjs/         pdf.js 4.10 (Apache-2.0)
sw.js                 service worker
docs/                 content pack format + sample pack
```
