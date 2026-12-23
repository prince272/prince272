import profile from "@/config/facts.json";
export const facts = {
  ...profile,
  experience: profile.experience.toSorted((a, b) =>
    b.start.localeCompare(a.start),
  ),
  projects: profile.projects.toSorted((a, b) => b.date.localeCompare(a.date)),
};
export const technicalSkills = Array.from(
  new Set([
    ...facts.experience.flatMap((job) => job.skills),
    ...facts.projects.toReversed().flatMap((project) => project.skills),
  ]),
);
export type Project = (typeof profile.projects)[number];
export { dateLabel, education } from "./education";
export const preview = process.env.VERCEL_ENV === "preview";
