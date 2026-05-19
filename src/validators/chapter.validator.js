import Joi from "joi";

export const reviewChapterSchema = Joi.object({
  status: Joi.string()
    .valid("yes", "no", "no_notes_needed")
    .required()
    .messages({
      "any.only": "invalid_review_status",
      "any.required": "review_status_required",
    }),
  revisionNotes: Joi.when("status", {
    is: "yes",
    then: Joi.string().trim().min(1).required().messages({
      "string.empty": "chapter_revision_notes_required",
      "any.required": "chapter_revision_notes_required",
    }),
    otherwise: Joi.string().trim().allow("").optional(),
  }),
});
