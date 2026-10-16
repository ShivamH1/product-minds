# Product Minds content brief

Build an original learning companion to all 40 chapters of Wouter de Bres's Product Design Psychology. The user approved the first comic and asks for simpler explanations, a real case study at the end, and a book-style web app. Work is authorized; proceed without further design approval. Each chapter contains four reader pages: original fictional comic, explanation, practice, then real case. Keep reading friendly, concise, accurate, and free of jargon. Preserve caveats and important ideas rather than copying prose.

## Required JSON shape

Each assigned file is an array of chapter objects with these exact keys:

```json
{
  "id": 1,
  "title": "Nobody Thinks Like You",
  "concept": "False consensus",
  "subtitle": "Your preferences are not everyone's preferences.",
  "sourceUrl": "https://productdesignpsychology.com/01-nobody-thinks-like-you/",
  "lesson": "One clear explanation in at most 24 words.",
  "story": [
    {"speaker":"arun","text":"Original spoken dialogue, at most 22 words.","caption":"Scene context, at most 12 words.","scene":"build"},
    {"speaker":"jo","text":"A user runs into the problem.","caption":"A realistic moment.","scene":"puzzled"},
    {"speaker":"maya","text":"A useful question or explanation.","caption":"The team notices the assumption.","scene":"think"},
    {"speaker":"arun","text":"A better next action.","caption":"The story moves forward.","scene":"test"}
  ],
  "insights": ["Three or four important insights, at most 30 words each."],
  "nuance": "An important limit or qualification, at most 35 words.",
  "quiz": {
    "question":"A specific scenario question, at most 25 words.",
    "options":["Choice A","Choice B","Choice C"],
    "answer":1,
    "feedback":["Why A is less useful.","Why B helps.","Why C is less useful."]
  },
  "action":"A small action to try on the reader's own product, at most 30 words.",
  "caseStudy": {
    "title":"A concrete real example",
    "company":"Company, product, or research team",
    "year":"2011",
    "evidenceLabel":"Documented example",
    "problem":"What actually happened; at most 35 words.",
    "change":"What they did or what the study compared; at most 40 words.",
    "outcome":"What the source supports; at most 40 words. Never invent impact or causal claims.",
    "lesson":"How it connects to this chapter; at most 25 words.",
    "caution":"Limits of this case or its evidence; at most 25 words.",
    "source":{"title":"Descriptive title of verified source","url":"https://..."}
  }
}
```

Arun is a developer, Maya is a product designer, Jo is a capable first-time user. Speaker must be arun, maya, or jo. Scene must be build, puzzled, think, test, discuss, or celebrate. Fictional comic scenes must not impersonate real company staff or imply their dialogue is factual. Use varied situations appropriate to each lesson; don't repeat the same app button scenario across chapters. Assign the best quiz answer to varied positions. Cases must be real and sourced, preferably primary company posts or original studies. Verify the source in the web tool, explain measured outcomes carefully, and include evidence limitations. The book chapter's historical example can be used with accurate attribution if that is the only reliable accessible source, but search for original evidence first. Do not claim a case proves a bias caused a company's failure. Keep material derived from each source under its tool-provided word limit (typically 200); use original fictional examples and paraphrases. Do not reproduce quotations. Read the actual chapter rather than infer its concept from the title. Preserve original chapter titles and numbers. Do not write UI code, deploy a site, or edit files assigned to other workers.
