import Book from "../models/book.model.js";
import Chapter from "../models/chapter.model.js";
import * as chapterWorkflow from "../workflows/chapter.workflow.js";

export const getChapterById = async (chapterId) => {
  const chapter = await Chapter.findById(chapterId);
  if (!chapter) {
    const error = new Error("chapter_not_found");
    error.statusCode = 404;
    throw error;
  }
  return chapter;
};

/**
 * Step 5: Editor reviews a generated chapter.
 */
export const reviewChapter = async (
  chapterId,
  { status, revisionNotes }
) => {
  const chapter = await getChapterById(chapterId);
  const book = await Book.findById(chapter.bookId);

  if (!book) {
    const error = new Error("book_not_found");
    error.statusCode = 404;
    throw error;
  }

  // Pause when editor says no or sends empty status
  if (!status || status === "no") {
    chapter.reviewStatus = "no";
    await chapter.save();

    book.status = "chapters_paused";
    await book.save();
    return chapter;
  }

  // Regenerate chapter with editor notes
  if (status === "yes") {
    if (!revisionNotes?.trim()) {
      const error = new Error("chapter_revision_notes_required");
      error.statusCode = 400;
      throw error;
    }

    const previousChapters = await Chapter.find({
      bookId: chapter.bookId,
      order: { $lt: chapter.order },
    }).sort({ order: 1 });

    const previousSummaries = previousChapters
      .map((ch) => `Chapter ${ch.order} (${ch.title}): ${ch.summary}`)
      .join("\n");

    const { content, summary } = await chapterWorkflow.rebuildChapter(
      book,
      chapter,
      revisionNotes,
      previousSummaries
    );

    chapter.content = content;
    chapter.summary = summary;
    chapter.revisionNotes = revisionNotes;
    chapter.reviewStatus = null;
    await chapter.save();

    if (book.status === "chapters_paused") {
      book.status = "chapters_in_progress";
      await book.save();
    }

    return chapter;
  }

  if (status === "no_notes_needed") {
    chapter.reviewStatus = "no_notes_needed";
    await chapter.save();

    if (book.status === "chapters_paused") {
      book.status = "chapters_in_progress";
      await book.save();
    }

    const totalChapters = await Chapter.countDocuments({
      bookId: chapter.bookId,
    });

    if (totalChapters === book.outlineChapters.length) {
      book.status = "chapters_completed";
      await book.save();
    }

    return chapter;
  }

  const error = new Error("invalid_review_status");
  error.statusCode = 400;
  throw error;
};
