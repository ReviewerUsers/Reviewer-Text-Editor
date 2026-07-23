# Reviewer Text Editor 📚🎮

Turn any pasted reviewer text into a set of interactive study games — no backend, no sign-up, no build step. Everything runs in the browser and saves to `localStorage`.

## Features

- ✅ Paste reviewer text
- ✅ Analyze text automatically
- ✅ Extract keywords and definitions
- ✅ Generate questions
- ✅ 8 mini-games
- ✅ Score system
- ✅ Review incorrect answers
- ✅ Save progress using LocalStorage
- ✅ Responsive UI
- ✅ Pure HTML/CSS/JavaScript (no backend required)

## Mini-Games

| Game | File |
|---|---|
| Fill in the Blank | `src/games/fillBlanks.html` |
| Flashcards | `src/games/flashcards.html` |
| True or False | `src/games/trueFalse.html` |
| Multiple Choice | `src/games/multipleChoice.html` |
| Matching Type | `src/games/matching.html` |
| Identification | `src/games/identification.html` |
| Guess the Missing Word | `src/games/guessMissing.html` |
| Crossword | `src/games/crossword.html` |

## Extra Features

- 🌗 Dark/Light mode
- 🔀 Randomized questions
- ⏱ Timer mode
- 🔀 Shuffle answers
- 🎯 Accuracy percentage
- 📊 Progress bar
- 🔁 Play Again
- ⬇️ Export reviewer as JSON
- ⬆️ Import reviewer
- 💾 LocalStorage save

## Getting Started

No build tools or server required.

1. Unzip the project.
2. Open `index.html` in your browser (double-click it, or use a local server like `npx serve` for best results with some browsers' file:// restrictions).
3. Click **Paste a New Reviewer**, paste your notes, and hit **Analyze Text**.
4. Review the extracted terms, then **Save & Build Games**.
5. Pick any of the 8 games from the hub and start studying!

### Recommended text format

One entry per line works best:

```
Photosynthesis - The process by which plants convert light energy into chemical energy.
Mitochondria: The organelle responsible for producing ATP.
Osmosis = The movement of water across a semi-permeable membrane.
```

Supported separators: `-`, `:`, `=`, `—`, `–`. If your text doesn't follow this format, the analyzer falls back to pulling likely keywords out of full sentences — results will vary, so the line-by-line format is recommended for best accuracy.

## Project Structure

```
Reviewer-Text-Editor/
├── index.html          # Landing page
├── style.css            # Landing page styles
├── db.js                # Lightweight check for a saved reviewer (landing page only)
├── assets/
│   ├── logo.png
│   └── icons/
├── src/
│   ├── mainpage.html    # Paste/analyze view + game hub
│   ├── css/
│   │   ├── main.css     # Design system & shared components
│   │   └── game.css     # Game-specific components
│   ├── js/
│   │   ├── app.js       # Mainpage logic (editor + hub)
│   │   ├── parser.js    # Text → term/definition extraction
│   │   ├── generator.js # Builds question sets per game
│   │   ├── game.js      # Shared game shell (header, timer, results)
│   │   ├── score.js     # Score tracking
│   │   ├── storage.js   # localStorage persistence
│   │   └── ui.js        # Theme, toasts, progress bar, timer
│   ├── games/            # The 8 mini-game pages
│   └── data/
│       └── sample.json   # "Load Sample" reviewer data
└── README.md
```

## How it works

1. **Parser** (`parser.js`) scans each line of your pasted text for a `Term - Definition` pattern (or `:`/`=`/dash variants). If fewer than 3 pairs are found, it falls back to mining full sentences for likely keywords.
2. **Generator** (`generator.js`) turns the extracted term/definition pairs into question sets tailored to each game type — e.g. blanking out the term in its own definition for Fill in the Blank, building 4-option questions for Multiple Choice, or laying out a criss-cross grid for the Crossword.
3. **Storage** (`storage.js`) saves your reviewer, settings, and per-game best scores to `localStorage` under the `rte_reviewer`, `rte_settings`, and `rte_progress` keys — nothing is sent to a server.
4. Each game page reads the saved reviewer, generates a fresh (optionally shuffled) question set, tracks your score with `score.js`, and shows a results screen with an accuracy breakdown and a review list of anything you missed.

## Data & Privacy

All data — your reviewer text, extracted terms, settings, and scores — is stored locally in your browser's `localStorage`. Nothing is uploaded anywhere. Use **Export Reviewer JSON** to back up or share a reviewer, and **Import Reviewer** to load one back in.

## Browser Support

Any modern browser (Chrome, Firefox, Edge, Safari). No dependencies beyond Google Fonts (loaded via CDN for typography) — the app still functions fully offline if fonts fail to load.
