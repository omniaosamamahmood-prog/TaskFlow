import type { Locale } from "./config";
import { ar } from "./locales/ar";
import { en, type TranslationDictionary } from "./locales/en";

const dictionaries: Record<Locale, TranslationDictionary> = { en, ar };

function getNestedValue(
  obj: TranslationDictionary,
  path: string
): string | undefined {
  const keys = path.split(".");
  let current: unknown = obj;

  for (const key of keys) {
    if (current && typeof current === "object" && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }

  return typeof current === "string" ? current : undefined;
}

function interpolate(
  template: string,
  values?: Record<string, string>
): string {
  if (!values) return template;

  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

export function getTranslations(locale: Locale) {
  const dictionary = dictionaries[locale];

  return function t(
    key: string,
    values?: Record<string, string>
  ): string {
    const value = getNestedValue(dictionary, key);
    if (!value) return key;
    return interpolate(value, values);
  };
}
