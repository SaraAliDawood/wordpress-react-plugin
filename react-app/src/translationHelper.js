// src/translationHelper.js
import enTranslation from "./TranslationFile/en.json";
import arTranslation from "./TranslationFile/ar.json";

const translations = {
  en: enTranslation,
  ar: arTranslation
};

export const translate = (key, lng) => {
  const translationData = translations[lng] || translations.en;
  return translationData[key] || key;
};

