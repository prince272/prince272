import { facts } from "@/components/data";
export default function sitemap() {
  return [
    "",
    "/cv",
    "/certificates",
    ...facts.projects.map((p) => "/work/" + p.slug),
  ].map((path) => ({
    url: facts.url + path,
  }));
}
