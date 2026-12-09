# Content pack format

A content pack is one JSON file that adds grammar units, exercises and vocabulary topics to the app, with no code changes. Import it in **Settings → Content packs → Import pack**. Packs are stored only in the browser on that device. They can be switched off or deleted at any time.

A unit or topic in a pack that has the same `id` as a built-in one replaces it. Any other id is added as a new unit or topic.

See [`sample-pack.json`](sample-pack.json) for a complete working example.

## Top level

| Field | Required | Description |
|---|---|---|
| `format` | yes | Always `"eiu-pack"` |
| `id` | yes | Unique id for the pack, e.g. `"publisher-grammar-b1"` |
| `name` | yes | Name shown in Settings |
| `version`, `author` | no | Shown in Settings |
| `categories` | no | `[{ "id", "en", "zh" }]`: groups for grammar units |
| `grammar` | no | Array of grammar units (see below) |
| `vocab` | no | Array of vocabulary topics (see below) |

## Grammar unit

```json
{
  "id": "unique-id",
  "cat": "category-id",
  "title": "Present perfect",
  "hint": "I have done",
  "zh": "Optional Chinese summary",
  "bookUnits": [7, 8],
  "points": [{ "h": "Heading", "p": "Explanation", "ex": ["Example sentence"] }],
  "ex": [ /* questions */ ]
}
```

`bookUnits` lists the unit numbers in the printed book. When the user has imported that book's PDF in **Books** and set the PDF page of Unit 1, the unit page shows links that open the book at those units.

### Question types

`___` (three or more underscores) in `q` is drawn as a blank.

| `t` | Fields | Example |
|---|---|---|
| `mc` | `q`, `o` (options), `a` (index of the correct option), `e` (explanation) | `{"t":"mc","q":"She ___ here.","o":["live","lives"],"a":1}` |
| `fill` | `q`, `a` (array of accepted answers), `e` | `{"t":"fill","q":"I ___ (go) home.","a":["went"]}` |
| `order` | `words` (the correct sentence, space-separated), optional `alt` (other accepted orders), `e` | `{"t":"order","words":"where do you live"}` |
| `error` | `parts` (the sentence in segments), `a` (index of the wrong segment), `fix` (correction), `e` | `{"t":"error","parts":["He","go","to school"],"a":1,"fix":"goes"}` |

`fill` answers are compared case-insensitively, ignoring punctuation and extra spaces. Contractions are expanded, so `'m going` also matches `am going`.

## Vocabulary topic

```json
{
  "id": "unique-id",
  "en": "At the airport",
  "zh": "在机场",
  "icon": "🛫",
  "words": [
    { "w": "gate", "pos": "n", "zh": "登机口", "def": "the place where you get on the plane", "ex": "Our flight leaves from gate 12." }
  ]
}
```

The app builds the quizzes automatically from each topic: meaning, word-from-meaning, sentence completion (from `ex`) and spelling. Each topic needs at least 4 words for the multiple-choice questions.
