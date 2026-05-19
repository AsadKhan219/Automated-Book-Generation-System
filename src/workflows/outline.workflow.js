import { generateText } from "../services/openai.service.js";
import { MAX_OUTLINE_CHAPTERS } from "../utils/chapterLimit.js";

const SYSTEM_PROMPT =
  "You are a professional book editor. Create clear, structured book outlines.";

const chapterLimitRule = `Create exactly ${MAX_OUTLINE_CHAPTERS} chapters only (no more, no less).`;

/**
 * Generate outline using initial notes from the author.
 */
export const buildOutline = async (book) => {
  const userPrompt = `
Book title: ${book.title}

Author notes for the outline:
${book.notesOnOutlineBefore}

Create a detailed book outline.
${chapterLimitRule}
Return ONLY a numbered list of chapters (one per line).
Format each line like: "1. Chapter Title"
`;

  return generateText(SYSTEM_PROMPT, userPrompt);
};

/**
 * Regenerate outline after editor requested changes (status: yes).
 */
export const rebuildOutlineWithNotes = async (book) => {
  const userPrompt = `
Book title: ${book.title}

Original outline:
${book.outline}

Original author notes:
${book.notesOnOutlineBefore}

Editor revision notes:
${book.notesOnOutlineAfter}

Update the outline based on the editor notes.
${chapterLimitRule}
Return ONLY a numbered list of chapters (one per line).
Format each line like: "1. Chapter Title"
`;

  return generateText(SYSTEM_PROMPT, userPrompt);
};
