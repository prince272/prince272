import profile from "@/config/facts.json";
export const facts = profile;
export type Project = (typeof profile.projects)[number];
export { dateLabel, education } from "./education";
export const preview = process.env.VERCEL_ENV === "preview";
