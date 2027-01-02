---
name: write-post
description:
  Writing rules for this blog. Use when drafting, editing, reviewing or titling
  a post in blog/, or when adding or changing a code sample for one in
  examples/.
---

# Writing a post

When asked to review, suggest changes and leave the post as it is. When asked
for a voice edit, reword the sentences that are there and don't add new ones.

## Prose

- Use British English in prose. Code keeps the platform's spelling, such as
  `color`.
- Make each statement concrete. Cut vague phrases, clichés, summary punchlines
  and straw men, and don't write "could" where the post can say what happens.
- Start with the point. Leave out "I'll", "in this post", "let's" and rhetorical
  questions.
- Stay factual about the subject. Say what something is and what it's for, and
  don't lead up to it with a hypothetical problem.
- Leave out anything the reader doesn't need, such as an aside or an explanation
  of something that's already clear.
- Join related points into sentences that flow. A run of short ones reads as
  disjointed.
- Stay on the topic. Don't give counts in headings, such as "5 ways", or list
  what something doesn't have.
- Use wording that covers every way to interact, such as "submitting the bid",
  and don't list the input methods.
- Don't invent facts or experience. Ask when only the author would know.

## Structure

- Group the outline as a few `##` headings with `###` headings under them.
- Open each section by saying what it covers, before any subheading. Don't
  repeat the heading, or say the same thing again in the next paragraph.
- A post makes sense to someone who hasn't read any others. Explain or link a
  term where it's first used.
- The description is about the post's topic in general, in words that make sense
  in search results, and doesn't start with "How to".
- Titles and headings make sense out of context, such as in search results or a
  link to the section. That includes each part of a series.
- Link to earlier posts where they explain something the post relies on, within
  a sentence and not in a list at the end.
- "What's next" in a series only mentions the next part.

## Code samples

- Samples are files in `examples/<post or series>/`, included with
  `{% example %}` and `{% exampleDiff %}`. `CLAUDE.md` describes the shortcodes
  and regions.
- Keep them minimal, correct and high level, test code above all. Leave out
  tooling config, edge cases, library quirks and helper libraries that only
  solve a detail.
- Show code inside the class or function it belongs to.
- Show or explain whatever a sample uses, or link to where it's explained.
- Test the behaviour of the code in the post, and not the platform's.

## Accuracy

- Check APIs against their documentation before writing about them, and run the
  sample where possible. Say plainly what wasn't checked.
- Check a feature's Baseline status on MDN. Say nothing about support if it's
  Baseline. If it isn't, link to MDN without listing browsers or versions.

## Before finishing

Reread the whole section after changing any of it, to check that it still opens
properly, flows and doesn't repeat itself.

Keep `draft: true` until the author asks to publish. With the post on the dev
server, check that its samples render, then run:

```sh
pnpm exec vp fmt <changed files>
pnpm exec vp lint
vale --no-global --minAlertLevel=warning blog/<post>.md
pnpm test
```
