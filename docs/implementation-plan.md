# Product Minds implementation plan

Goal: A complete private book reader for 40 original visual lessons, each ending in a real sourced case study.

The user explicitly authorized proceeding with the web application after approving the comic direction. Execute in this session. Three research workers own separate chapter JSON files; the main agent owns application code, artwork, integration, review, and publishing.

## Design

Use the approved comic's paper, ink, coral, mustard and teal palette against a quiet blue desk. Tokens: paper #fffaf0, ink #243543, coral #d7654b, mustard #e7b64b, teal #397d7b, desk #dce6e7. A central open book is the primary visual, with a spine, page stack and bookmark ribbon. Typography: friendly rounded sans-serif for controls and dialogue, literary Georgia for headings. Avoid dashboard card grids. All body content is left aligned, with readable measure and generous line height.

Desktop shows two pages of a chapter at a time; mobile shows one. Each chapter has four pages: comic, explanation, practice, case study. Page turns animate in response to navigation, respect reduced-motion, and never hide required controls. Contents allows search and navigation through four parts. Reading position, quiz answers and bookmarks persist locally with resilient parsing. A reset is not required. No accounts, payments, server data or external app integration.

## File map

- dist/index.html: document shell, metadata, loading and noscript states.
- dist/styles.css: responsive book, comic panels, contents dialog, transitions and focus states.
- dist/app.js: rendering, navigation, controls, keyboard handling, quiz responses and local persistence.
- dist/reader-state.mjs: pure state normalization, navigation, chapter filtering, storage serialization.
- dist/data/chapters-01.json, chapters-02-14.json, chapters-15-27.json, chapters-28-40.json: vetted chapter content.
- dist/assets/: generated character artwork and approved Chapter 1 comic pages.
- tests/reader-state.test.mjs: boundaries, corrupt state, filtering, persistence and quiz restoration.
- scripts/check-content.mjs: check all 40 IDs, required sections, source URLs, quiz answers and asset references.
- docs/content-brief.md: shared editorial requirements and exact schema.

## Execution

1. Write reader-state tests for invalid saved data, first/last navigation, mobile/desktop spread rules, bookmarks and search. Run them to observe missing module failure. Implement pure state functions and rerun.
2. Build the original character artwork and static reader shell. Implement cover, contents, search, keyboard and button navigation, zoomable original comic, reading position, accessible answer feedback and bookmarks.
3. Integrate all 40 chapters. Validate numbering, case evidence, complete four-page structure, 3–4 insights each, and no placeholders.
4. Preview on desktop and mobile; check page turns, navigation, book progress, filtering, quizzes, saved state, reduced motion and text overflow. Use real browser measurements/screenshots when available.
5. Review with a fresh agent, fix actionable findings, rerun checks, package and deploy using Sites as private. Open the resulting URL. Report anything unverified honestly.

## Review focus

- Empty or corrupt localStorage must not prevent reading.
- Rapid page navigation cannot leave stale or missing pages.
- Narrow screens and long chapter titles must remain legible and navigable.
- Modal contents must manage keyboard focus and close predictably.
- Case outcomes and quotations must not be fabricated or imply unsupported causal effects.

## Progress

- Planning and content schema prepared.
- All 40 chapters researched and integrated; three independent content batches plus Chapter 1.
- Reader state implemented after failing tests; all eight tests pass.
- App, generated character artwork, page-turn animation, responsive pages, search, saved progress, bookmarks and quizzes completed.
- Independent review and browser testing completed; accessible naming and focus retention repaired. See verification.md.
- Packaging and private publication in progress.
