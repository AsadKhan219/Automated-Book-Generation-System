import { generateText } from "../services/openai.service.js";

const SYSTEM_PROMPT =
  "You are a skilled fiction/non-fiction writer. Write engaging book chapters.";

/**
 * Generate one chapter using outline + summaries from previous chapters.
 */
export const buildChapter = async (book, chapterMeta, previousSummaries) => {
  const contextBlock = previousSummaries
    ? `\nSummaries of previous chapters:\n${previousSummaries}\n`
    : "";

  const userPrompt = `
Book title: ${book.title}

Full outline:
${book.outline}

Write chapter ${chapterMeta.order}: "${chapterMeta.title}"
${contextBlock}
Write the full chapter content (roughly 400-600 words).
`;

  const content = await generateText(SYSTEM_PROMPT, userPrompt);
  const summary = await buildChapterSummary(chapterMeta.title, content);

  return { content, summary };
};

/**
 * Regenerate a chapter when editor status is "yes" and notes are provided.
 */
export const rebuildChapter = async (
  book,
  chapter,
  revisionNotes,
  previousSummaries
) => {
  const contextBlock = previousSummaries
    ? `\nSummaries of previous chapters:\n${previousSummaries}\n`
    : "";

  const userPrompt = `
Book title: ${book.title}

Full outline:
${book.outline}

Chapter ${chapter.order}: "${chapter.title}"

Previous chapter content:
${chapter.content}

Editor revision notes:
${revisionNotes}
${contextBlock}
Rewrite this chapter using the editor notes.
Write the full chapter content (roughly 400-600 words).
`;

  const content = await generateText(SYSTEM_PROMPT, userPrompt);
  const summary = await buildChapterSummary(chapter.title, content);

  return { content, summary };
};

const buildChapterSummary = async (chapterTitle, chapterContent) => {
  const summaryPrompt = `
Summarize the following chapter in 2-3 sentences.
Chapter title: ${chapterTitle}

Content:
${chapterContent}
`;

  return generateText(
    "You write concise chapter summaries for continuity.",
    summaryPrompt
  );
};
