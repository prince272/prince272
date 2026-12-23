import { ArrowUpRight, Download } from "lucide-react";
import {
  dateLabel,
  education,
  facts,
  technicalSkills,
} from "@/components/data";
import { Button } from "@/components/ui/button";
import "./cv.css";

const title = `${facts.name} | ${facts.role} CV`;
const description = `${facts.role} in ${facts.location}. ${facts.intro}`;
export const metadata = {
  title,
  description,
  alternates: { canonical: "/cv" },
  openGraph: { title, description, url: "/cv", images: ["/social.jpg"] },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/social.jpg"],
  },
};

export default function CV() {
  const degree = facts.education;
  const awardSource = facts.projects.find((p) => p.slug === "academy")?.extra;
  return (
    <main id="main" className="wrap cv-page">
      <div className="cv-heading">
        <div>
          <h1>{facts.name}</h1>
          <p>
            {facts.role} · {facts.location}
          </p>
        </div>
        <Button asChild size="lg">
          <a href={facts.cv} download>
            <Download data-icon="inline-start" /> Download CV
          </a>
        </Button>
      </div>
      <div className="cv-contact">
        <a href={"mailto:" + facts.email}>{facts.email}</a>
        <a href={facts.url}>{new URL(facts.url).hostname}</a>
        <a href={facts.github}>
          GitHub <ArrowUpRight />
        </a>
        <a href={facts.linkedin}>
          LinkedIn <ArrowUpRight />
        </a>
      </div>
      <section id="experience">
        <h2>Experience</h2>
        <div>
          {facts.experience.map((job) => (
            <article key={job.company + job.start}>
              <div className="cv-row">
                <h3>
                  <a href={job.proof}>
                    {job.company} <ArrowUpRight />
                  </a>
                </h3>
                <span>
                  <time dateTime={job.start}>{dateLabel(job.start)}</time>
                  {" – "}
                  {job.end ? (
                    <time dateTime={job.end}>{dateLabel(job.end)}</time>
                  ) : (
                    "Present"
                  )}
                </span>
              </div>
              <p className="cv-position">{job.title}</p>
              <ul>
                {job.bullets.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section id="projects">
        <h2>Selected projects</h2>
        <div>
          {facts.projects.map((project) => (
            <article key={project.slug}>
              <div className="cv-row">
                <h3>
                  <a href={"/work/" + project.slug}>
                    {project.name} <ArrowUpRight />
                  </a>
                </h3>
                <time dateTime={project.date}>{dateLabel(project.date)}</time>
              </div>
              <p>{project.bullet}</p>
              <div className="cv-proof">
                <a href={project.proof}>
                  {project.label} <ArrowUpRight />
                </a>
                <a href={project.code}>
                  {project.codeLabel} <ArrowUpRight />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="skills">
        <h2>Technical skills</h2>
        <p>{technicalSkills.join(", ")}</p>
      </section>
      <section id="education">
        <h2>Education</h2>
        <div>
          <p>
            {education(degree)}
            {degree.credentialUrl && (
              <>
                {" "}
                <a href={degree.credentialUrl}>Credential</a>
              </>
            )}
          </p>
          {facts.qualifications.map((q) => (
            <p key={q}>{q}</p>
          ))}
          <a className="cv-collection" href="/certificates">
            View all {facts.certificates.length} certificates <ArrowUpRight />
          </a>
        </div>
      </section>
      {facts.award && (
        <section id="award">
          <h2>Award</h2>
          <div>
            {awardSource ? (
              <a href={awardSource}>
                {facts.award} <ArrowUpRight />
              </a>
            ) : (
              facts.award
            )}
          </div>
        </section>
      )}
    </main>
  );
}
