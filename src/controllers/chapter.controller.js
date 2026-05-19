import * as chapterService from "../services/chapter.service.js";
import { translate } from "../utils/i18n.js";

export const reviewChapter = async (req, res) => {
  const lang = req.lang || "en";

  try {
    const chapter = await chapterService.reviewChapter(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: translate("chapter_review_updated", lang),
      data: chapter,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    const messageKey = error.message || "internal_server_error";

    return res.status(statusCode).json({
      success: false,
      message: translate(messageKey, lang),
      data: null,
    });
  }
};
