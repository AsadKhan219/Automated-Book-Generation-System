import Joi from "joi";

const reviewStatusSchema = Joi.string()
  .valid("yes", "no", "no_notes_needed")
  .messages({
    "any.only": "invalid_review_status",
    "any.required": "review_status_required",
  });

export const createBookSchema = Joi.object({
  title: Joi.string().trim().min(1).required().messages({
    "string.empty": "title_required",
    "any.required": "title_required",
  }),
  notesOnOutlineBefore: Joi.string().trim().allow("").optional(),
});

export const reviewOutlineSchema = Joi.object({
  status: reviewStatusSchema.required(),
  notesOnOutlineAfter: Joi.when("status", {
    is: "yes",
    then: Joi.string().trim().min(1).required().messages({
      "string.empty": "outline_revision_notes_required",
      "any.required": "outline_revision_notes_required",
    }),
    otherwise: Joi.string().trim().allow("").optional(),
  }),
});
