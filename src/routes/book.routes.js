import { Router } from "express";
import {
  createBook,
  generateOutline,
  reviewOutline,
  generateChapters,
  compileBook,
} from "../controllers/book.controller.js";
import validate from "../middleware/validate.js";
import {
  createBookSchema,
  reviewOutlineSchema,
} from "../validators/book.validator.js";

const router = Router();

router.post("/", validate(createBookSchema), createBook);
router.post("/:id/generate-outline", generateOutline);
router.patch("/:id/review-outline", validate(reviewOutlineSchema), reviewOutline);
router.post("/:id/generate-chapters", generateChapters);
router.post("/:id/compile", compileBook);

export default router;
