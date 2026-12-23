import type { MetadataRoute } from "next";
import { facts } from "@/components/data";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: facts.name + " | " + facts.role,
    short_name: facts.name,
    start_url: "/",
    display: "browser",
    icons: [192, 512].map((size) => ({
      src: "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
    })),
  };
}
