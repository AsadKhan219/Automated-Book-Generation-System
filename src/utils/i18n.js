import en from "../../locales/en.json" with { type: "json" };
import es from "../../locales/es.json" with { type: "json" };

const locales = { en, es };

export const translate = (key, lang = "en") => {
  const dictionary = locales[lang] || locales.en;
  return dictionary[key] || locales.en[key] || key;
};
