# Product Minds

A private, illustrated learning companion to all 40 chapters of Product Design Psychology by Wouter de Bres.

Each chapter contains four pages: an original fictional comic, a plain-language explanation, an interactive decision, and a sourced real example. Case types and evidence limitations are visible. The full illustrated Chapter 1 pilot is also accessible from its story page.

## Run locally

From this directory, run `npm run dev` and open `http://127.0.0.1:4173`. The app is buildless HTML, CSS and JavaScript; no package installation is needed.

Run `npm test` for reading-state checks and `npm run check` to verify all chapter content and assets.

## Reading

Desktop shows two-page spreads. Mobile shows single pages. Use the controls, arrow keys, or a horizontal swipe to turn pages. Contents supports chapter, concept and case-study searches. Reading position, quiz responses, bookmarks and completed chapters are stored in the current browser. Reduced-motion preferences disable page-turn animation.

## Sources and artwork

The original book is at https://productdesignpsychology.com/. Each chapter and case links to its source. The stories, dialogue and exercises are original additions. Generated character artwork is in `dist/assets/characters.png`; the generation prompt is in `docs/artwork.json`. The three original Chapter 1 images are retained in the same asset folder. No external app accounts or plugins are required for reading.

## Implementation notes

`dist/reader-state.mjs` owns state validation, navigation and filtering. `dist/app.js` renders the book and connects UI events. Chapter arrays are stored in four files under `dist/data/`. `.openai/hosting.json` identifies the private Site.
