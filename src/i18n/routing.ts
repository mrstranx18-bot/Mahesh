import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "hi", "mr", "ta", "te", "kn", "gu", "bn"],
  defaultLocale: "en",
  localePrefix: "always",
});
