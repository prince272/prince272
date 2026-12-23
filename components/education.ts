export const dateLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso.slice(0, 7) + "-01"));
export function education(e: {
  program: string;
  school: string;
  status: string;
  expectedOn: string | null;
  awardedOn: string | null;
  credentialUrl: string | null;
}) {
  for (const date of [e.expectedOn, e.awardedOn])
    if (date && new Date(date).toISOString().slice(0, 10) !== date)
      throw Error("Invalid degree date");
  if (e.credentialUrl && new URL(e.credentialUrl).protocol !== "https:")
    throw Error("Use an HTTPS credential link");
  if (e.status === "in_progress" && !e.awardedOn && !e.credentialUrl)
    return (
      e.program +
      ", " +
      e.school +
      " — In progress" +
      (e.expectedOn ? " (expected " + dateLabel(e.expectedOn) + ")" : "") +
      "."
    );
  if (
    e.status === "awarded" &&
    e.awardedOn &&
    !e.expectedOn &&
    e.awardedOn <= new Date().toISOString().slice(0, 10)
  )
    return (
      e.program + ", " + e.school + " — Awarded " + dateLabel(e.awardedOn) + "."
    );
  throw Error("Review degree dates and status");
}
