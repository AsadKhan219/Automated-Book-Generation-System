import mongoose from "mongoose";

const outlineChapterSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    notesOnOutlineBefore: { type: String, trim: true, default: "" },
    notesOnOutlineAfter: { type: String, trim: true, default: "" },
    outline: { type: String, default: "" },
    outlineChapters: { type: [outlineChapterSchema], default: [] },
    // Review: yes | no | no_notes_needed
    outlineReviewStatus: { type: String, default: null },
    status: {
      type: String,
      enum: [
        "created",
        "outline_generated",
        "outline_paused",
        "outline_approved",
        "chapters_in_progress",
        "chapters_paused",
        "chapters_completed",
        "compiled",
      ],
      default: "created",
    },
    compiledFilePath: { type: String, default: "" },
  },
  { timestamps: true }
);

const Book = mongoose.model("Book", bookSchema);

export default Book;
