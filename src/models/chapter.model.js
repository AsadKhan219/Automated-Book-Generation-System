import mongoose from "mongoose";

const chapterSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    order: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    summary: { type: String, default: "" },
    revisionNotes: { type: String, trim: true, default: "" },
    reviewStatus: { type: String, default: null },
  },
  { timestamps: true }
);

chapterSchema.index({ bookId: 1, order: 1 }, { unique: true });

const Chapter = mongoose.model("Chapter", chapterSchema);

export default Chapter;
