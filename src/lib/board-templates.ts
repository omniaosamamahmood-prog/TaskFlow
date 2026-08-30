import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

export const BLANK_TEMPLATE_ID = "blank";

export const BOARD_TEMPLATE_IDS = ["personal", "software", "study"] as const;

export type CatalogTemplateId = (typeof BOARD_TEMPLATE_IDS)[number];
export type BoardTemplateId = CatalogTemplateId | typeof BLANK_TEMPLATE_ID;

export type SeededList = {
  title: string;
  tasks: string[];
};

export type BoardTemplateSeed = {
  defaultTitle: string | null;
  lists: SeededList[];
};

type LocalizedTemplate = Record<Locale, BoardTemplateSeed>;

const blankLists: Record<Locale, string[]> = {
  en: ["To Do", "In Progress", "Done"],
  ar: ["للإنجاز", "قيد التنفيذ", "مكتمل"],
};

const catalog: Record<CatalogTemplateId, LocalizedTemplate> = {
  personal: {
    en: {
      defaultTitle: "Personal Tasks",
      lists: [
        { title: "To Do", tasks: ["Plan my day", "Finish an important task", "Review completed work"] },
        { title: "In Progress", tasks: [] },
        { title: "Done", tasks: [] },
      ],
    },
    ar: {
      defaultTitle: "المهام الشخصية",
      lists: [
        { title: "للإنجاز", tasks: ["تخطيط مهام اليوم", "إنهاء مهمة مهمة", "مراجعة العمل المكتمل"] },
        { title: "قيد التنفيذ", tasks: [] },
        { title: "مكتمل", tasks: [] },
      ],
    },
  },
  software: {
    en: {
      defaultTitle: "Website Redesign",
      lists: [
        {
          title: "To Do",
          tasks: [
            "Design homepage",
            "Build navbar",
            "Create login page",
            "Test responsive layout",
          ],
        },
        { title: "In Progress", tasks: [] },
        { title: "Review", tasks: [] },
        { title: "Done", tasks: [] },
      ],
    },
    ar: {
      defaultTitle: "إعادة تصميم الموقع",
      lists: [
        {
          title: "للإنجاز",
          tasks: [
            "تصميم الصفحة الرئيسية",
            "بناء شريط التنقل",
            "إنشاء صفحة تسجيل الدخول",
            "اختبار التصميم المتجاوب",
          ],
        },
        { title: "قيد التنفيذ", tasks: [] },
        { title: "المراجعة", tasks: [] },
        { title: "مكتمل", tasks: [] },
      ],
    },
  },
  study: {
    en: {
      defaultTitle: "Study Plan",
      lists: [
        {
          title: "To Study",
          tasks: ["Read chapter 1", "Complete practice exercises", "Review notes"],
        },
        { title: "In Progress", tasks: [] },
        { title: "Done", tasks: [] },
      ],
    },
    ar: {
      defaultTitle: "خطة دراسية",
      lists: [
        {
          title: "للدراسة",
          tasks: ["قراءة الفصل الأول", "إكمال التمارين", "مراجعة الملاحظات"],
        },
        { title: "قيد التنفيذ", tasks: [] },
        { title: "مكتمل", tasks: [] },
      ],
    },
  },
};

export function isBoardTemplateId(value: unknown): value is BoardTemplateId {
  return (
    value === BLANK_TEMPLATE_ID ||
    (typeof value === "string" &&
      BOARD_TEMPLATE_IDS.includes(value as CatalogTemplateId))
  );
}

export function resolveTemplateLocale(value: unknown): Locale {
  return typeof value === "string" && isLocale(value) ? value : defaultLocale;
}

export function getBoardTemplate(
  templateId: BoardTemplateId,
  locale: Locale
): BoardTemplateSeed {
  if (templateId === BLANK_TEMPLATE_ID) {
    return {
      defaultTitle: null,
      lists: blankLists[locale].map((title) => ({ title, tasks: [] })),
    };
  }

  return catalog[templateId][locale];
}
