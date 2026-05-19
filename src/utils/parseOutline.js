import { MAX_OUTLINE_CHAPTERS } from "./chapterLimit.js";

/**
 * Parse numbered chapter lines from an AI outline into structured chapters.
 * Capped at MAX_OUTLINE_CHAPTERS (default 5).
 */
export const parseOutlineChapters = (outlineText) => {
  const lines = outlineText.split("\n").filter((line) => line.trim());
  const chapters = [];

  for (const line of lines) {
    const match =
      line.match(/^(?:chapter\s*)?(\d+)[.:\)\-]\s*(.+)$/i) ||
      line.match(/^(\d+)\.\s+(.+)$/);

    if (match) {
      chapters.push({
        order: chapters.length + 1,
        title: match[2].trim(),
      });
    }
  }

  return chapters.slice(0, MAX_OUTLINE_CHAPTERS);
};
