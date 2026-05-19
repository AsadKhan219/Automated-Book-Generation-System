import Book from "../models/book.model.js";
import Chapter from "../models/chapter.model.js";
import { parseOutlineChapters } from "../utils/parseOutline.js";
import { sendEmail } from "../utils/mailer.js";
import * as outlineWorkflow from "../workflows/outline.workflow.js";
import * as chapterWorkflow from "../workflows/chapter.workflow.js";
import { writeBookToFile } from "../workflows/compile.workflow.js";

const notifyTo = () => process.env.NOTIFY_TO || process.env.EMAIL;

export const createBook = async ({ title, notesOnOutlineBefore }) => {
  return Book.create({
    title,
    notesOnOutlineBefore: notesOnOutlineBefore || "",
  });
};

export const getBookById = async (bookId) => {
  const book = await Book.findById(bookId);
  if (!book) {
    const error = new Error("book_not_found");
    error.statusCode = 404;
    throw error;
  }
  return book;
};

/**
 * Step 2: Generate outline (only when notesOnOutlineBefore exists).
 */
export const generateOutline = async (bookId) => {
  const book = await getBookById(bookId);

  if (!book.notesOnOutlineBefore?.trim()) {
    const error = new Error("notes_on_outline_before_required");
    error.statusCode = 400;
    throw error;
  }

  const outline = await outlineWorkflow.buildOutline(book);
  const outlineChapters = parseOutlineChapters(outline);

  if (!outlineChapters.length) {
    const error = new Error("outline_parse_failed");
    error.statusCode = 500;
    throw error;
  }

  book.outline = outline;
  book.outlineChapters = outlineChapters;
  book.outlineReviewStatus = null;
  book.status = "outline_generated";
  await book.save();

  await sendEmail({
    to: notifyTo(),
    subject: "Outline Ready for Review",
    text: `The outline for "${book.title}" is ready for review.\nBook ID: ${book._id}`,
  });

  return book;
};

/**
 * Step 3: Editor reviews the outline.
 */
export const reviewOutline = async (bookId, { status, notesOnOutlineAfter }) => {
  const book = await getBookById(bookId);

  if (!book.outline) {
    const error = new Error("outline_not_generated");
    error.statusCode = 400;
    throw error;
  }

  // Pause workflow when editor says no or sends empty status
  if (!status || status === "no") {
    book.outlineReviewStatus = "no";
    book.status = "outline_paused";
    await book.save();
    return book;
  }

  // Regenerate outline with editor notes
  if (status === "yes") {
    if (!notesOnOutlineAfter?.trim()) {
      const error = new Error("outline_revision_notes_required");
      error.statusCode = 400;
      throw error;
    }

    book.notesOnOutlineAfter = notesOnOutlineAfter;
    book.outlineReviewStatus = "yes";

    const outline = await outlineWorkflow.rebuildOutlineWithNotes(book);
    const outlineChapters = parseOutlineChapters(outline);

    if (!outlineChapters.length) {
      const error = new Error("outline_parse_failed");
      error.statusCode = 500;
      throw error;
    }

    book.outline = outline;
    book.outlineChapters = outlineChapters;
    book.outlineReviewStatus = null;
    book.status = "outline_generated";
    await book.save();

    await sendEmail({
      to: notifyTo(),
      subject: "Outline Ready for Review",
      text: `The revised outline for "${book.title}" is ready for review.\nBook ID: ${book._id}`,
    });

    return book;
  }

  if (status === "no_notes_needed") {
    book.outlineReviewStatus = "no_notes_needed";
    book.status = "outline_approved";
    await book.save();
    return book;
  }

  const error = new Error("invalid_review_status");
  error.statusCode = 400;
  throw error;
};

/**
 * Step 4: Generate the next chapter (one at a time).
 */
export const generateNextChapter = async (bookId) => {
  const book = await getBookById(bookId);

  if (book.status === "outline_paused" || book.status === "chapters_paused") {
    const error = new Error("workflow_paused");
    error.statusCode = 400;
    throw error;
  }

  if (book.status !== "outline_approved" && book.status !== "chapters_in_progress") {
    const error = new Error("outline_not_approved");
    error.statusCode = 400;
    throw error;
  }

  const existingChapters = await Chapter.find({ bookId })
    .sort({ order: 1 })
    .lean();

  const lastChapter = existingChapters[existingChapters.length - 1];

  // Block until the previous chapter is reviewed
  if (lastChapter && lastChapter.reviewStatus !== "no_notes_needed") {
    const error = new Error("previous_chapter_review_pending");
    error.statusCode = 400;
    throw error;
  }

  const nextOrder = lastChapter ? lastChapter.order + 1 : 1;
  const nextMeta = book.outlineChapters.find((ch) => ch.order === nextOrder);

  if (!nextMeta) {
    book.status = "chapters_completed";
    await book.save();
    const error = new Error("all_chapters_already_generated");
    error.statusCode = 400;
    throw error;
  }

  const previousSummaries = existingChapters
    .map((ch) => `Chapter ${ch.order} (${ch.title}): ${ch.summary}`)
    .join("\n");

  const { content, summary } = await chapterWorkflow.buildChapter(
    book,
    nextMeta,
    previousSummaries
  );

  const chapter = await Chapter.create({
    bookId,
    order: nextMeta.order,
    title: nextMeta.title,
    content,
    summary,
    reviewStatus: null,
  });

  book.status = "chapters_in_progress";
  await book.save();

  await sendEmail({
    to: notifyTo(),
    subject: "Chapter Ready for Review",
    text: `Chapter ${chapter.order}: "${chapter.title}" for "${book.title}" is ready for review.\nChapter ID: ${chapter._id}\nBook ID: ${book._id}`,
  });

  return chapter;
};

/**
 * Step 6: Compile all approved chapters into a .txt file.
 */
export const compileBook = async (bookId) => {
  const book = await getBookById(bookId);
  const chapters = await Chapter.find({ bookId }).sort({ order: 1 });

  if (chapters.length !== book.outlineChapters.length) {
    const error = new Error("chapters_not_complete");
    error.statusCode = 400;
    throw error;
  }

  const pendingReview = chapters.some(
    (ch) => ch.reviewStatus !== "no_notes_needed"
  );

  if (pendingReview) {
    const error = new Error("chapters_review_pending");
    error.statusCode = 400;
    throw error;
  }

  const filePath = await writeBookToFile(book, chapters);

  book.compiledFilePath = filePath;
  book.status = "compiled";
  await book.save();

  await sendEmail({
    to: notifyTo(),
    subject: "Book Compilation Completed",
    text: `"${book.title}" has been compiled successfully.\nBook ID: ${book._id}\nFile: ${filePath}`,
  });

  return { book, filePath };
};
