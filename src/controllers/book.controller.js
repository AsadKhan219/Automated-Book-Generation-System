import * as bookService from "../services/book.service.js";
import { translate } from "../utils/i18n.js";

const handleError = (res, error, lang) => {
  const statusCode = error.statusCode || 500;
  const messageKey = error.message || "internal_server_error";

  return res.status(statusCode).json({
    success: false,
    message: translate(messageKey, lang),
    data: null,
  });
};

export const createBook = async (req, res) => {
  const lang = req.lang || "en";

  try {
    const book = await bookService.createBook(req.body);

    return res.status(201).json({
      success: true,
      message: translate("book_created_successfully", lang),
      data: book,
    });
  } catch (error) {
    return handleError(res, error, lang);
  }
};

export const generateOutline = async (req, res) => {
  const lang = req.lang || "en";

  try {
    const book = await bookService.generateOutline(req.params.id);

    return res.status(200).json({
      success: true,
      message: translate("outline_generated_successfully", lang),
      data: book,
    });
  } catch (error) {
    return handleError(res, error, lang);
  }
};

export const reviewOutline = async (req, res) => {
  const lang = req.lang || "en";

  try {
    const book = await bookService.reviewOutline(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: translate("outline_review_updated", lang),
      data: book,
    });
  } catch (error) {
    return handleError(res, error, lang);
  }
};

export const generateChapters = async (req, res) => {
  const lang = req.lang || "en";

  try {
    const chapter = await bookService.generateNextChapter(req.params.id);

    return res.status(201).json({
      success: true,
      message: translate("chapter_generated_successfully", lang),
      data: chapter,
    });
  } catch (error) {
    return handleError(res, error, lang);
  }
};

export const compileBook = async (req, res) => {
  const lang = req.lang || "en";

  try {
    const result = await bookService.compileBook(req.params.id);

    return res.status(200).json({
      success: true,
      message: translate("book_compiled_successfully", lang),
      data: result,
    });
  } catch (error) {
    return handleError(res, error, lang);
  }
};
