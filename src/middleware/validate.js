import { translate } from "../utils/i18n.js";

const validate = (schema) => (req, res, next) => {
  const lang = req.headers["accept-language"]?.startsWith("es") ? "es" : "en";

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details
      .map((detail) => translate(detail.message, lang))
      .join(", ");

    return res.status(400).json({
      success: false,
      message: translate("validation_failed", lang) + ": " + message,
      data: null,
    });
  }

  req.body = value;
  req.lang = lang;
  next();
};

export default validate;
