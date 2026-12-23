import { facts, preview } from "@/components/data";
export default function robots() {
  return {
    rules: preview
      ? { userAgent: "*", disallow: "/" }
      : { userAgent: "*", allow: "/" },
    sitemap: preview ? undefined : facts.url + "/sitemap.xml",
  };
}
