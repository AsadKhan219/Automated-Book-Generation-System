import { Router } from "express";
import { reviewChapter } from "../controllers/chapter.controller.js";
import validate from "../middleware/validate.js";
import { reviewChapterSchema } from "../validators/chapter.validator.js";

const router = Router();

router.patch("/:id/review", validate(reviewChapterSchema), reviewChapter);

export default router;
