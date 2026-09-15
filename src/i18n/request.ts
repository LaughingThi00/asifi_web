import { getRequestConfig } from "next-intl/server";
import { siteConfig } from "@/config/site";

export default getRequestConfig(async () => ({
  locale: siteConfig.locale,
  messages: (await import(`../../messages/${siteConfig.locale}.json`)).default,
}));
