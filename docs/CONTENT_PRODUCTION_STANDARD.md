# RETRY IN LIBRARY — Content Production Standard

## Non-negotiable chapter acceptance criteria

Every published chapter must be a complete, independently useful bilingual learning unit. A chapter is **not complete** merely because a page exists or a target number is printed in its heading.

1. **Length:** At least 200 A4-equivalent printed pages, measured with a fixed export profile (A4, 11 pt body text, 1.15 line spacing, standard margins). HTML viewport length is not a reliable page count. Record the generated word count and exported page count in the chapter metadata.
2. **Bilingual parity:** Telugu and English must each explain the same concepts, examples, definitions, exceptions, and exam-relevant details. Do not use a short translation as a substitute for a full language version.
3. **MCQs:** At least 500 distinct, topic-aligned questions per chapter. Every question must have four plausible options, exactly one defensible correct answer, an answer key, and an explanation in Telugu and English. Avoid paraphrase duplicates and answer-position patterns.
4. **Depth:** Include prerequisite concepts, terminology, historical/developmental context where relevant, principles, classifications, step-by-step explanations, worked examples, diagrams/tables where useful, common misconceptions, edge cases, applied examples, exam-oriented analysis, revision notes, and practice.
5. **Originality:** Write explanations and questions from first principles. Do not copy or closely paraphrase copyrighted books, coaching material, paid question banks, websites, or other protected expression. Facts and public-domain legal/constitutional texts may be accurately described or quoted only where legally permitted; cite authoritative factual references in a source note. Never copy a source's distinctive explanation or question wording.
6. **Accuracy:** Check every answer and explanation against reliable primary/official or standard public references where applicable. Flag time-sensitive facts with an as-of date. Do not invent facts, citations, statistics, or exam claims.
7. **Technical quality:** Valid HTML; semantic headings; responsive layout; keyboard-accessible quiz controls; unique IDs; no broken internal links; no console errors; quiz scoring and reset tested; Telugu font fallback; no external dependency required for reading core content.
8. **Release gate:** A chapter may be marked `complete` only after content, bilingual parity, MCQ count/uniqueness, answer validation, accessibility, HTML validation, and link checks pass. Otherwise use `in-progress` or `needs-review`.

## Scale and delivery

The target is 100 chapters for each subject. Existing files are an inventory, not proof that the target content standard is met. Improve existing chapter files in place where appropriate; do not create empty placeholder chapters or inflate counts with duplicate content. Work in small auditable commits, preserve existing navigation, and keep subject boundaries intact.

## Polity safeguard

Do not create Chapter 41 or any later Indian Polity chapter until the project owner explicitly confirms the previously reported issue is resolved and requests continuation. Existing Polity files may be audited without adding new chapter content.

## Progress semantics

- `inventory`: file exists; content not yet certified.
- `in-progress`: active authoring/revision.
- `needs-review`: content exists but one or more release gates are unverified.
- `complete`: every release gate above has been verified.

No chapter should be represented as complete based only on file presence, file size, or a heading that claims a page/MCQ count.
