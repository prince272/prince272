import {
  ArrowUpRight,
  BriefcaseBusiness,
  CodeXml,
  Download,
  FolderOpen,
  GitBranch,
  Globe,
  GraduationCap,
  Mail,
  Network,
  Trophy,
} from "lucide-react";
import {
  cvCertificates,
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
        <a href={"mailto:" + facts.email}>
          <Mail aria-hidden="true" />
          {facts.email}
        </a>
        <a href={facts.url}>
          <Globe aria-hidden="true" />
          {new URL(facts.url).hostname}
        </a>
        <a href={facts.github}>
          <GitBranch aria-hidden="true" /> GitHub
        </a>
        <a href={facts.linkedin}>
          <Network aria-hidden="true" /> LinkedIn
        </a>
      </div>
      <section id="experience">
        <h2 className="with-icon">
          <BriefcaseBusiness aria-hidden="true" /> Experience
        </h2>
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
        <h2 className="with-icon">
          <FolderOpen aria-hidden="true" /> Selected projects
        </h2>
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
        <h2 className="with-icon">
          <CodeXml aria-hidden="true" /> Technical skills
        </h2>
        <p>{technicalSkills.join(", ")}</p>
      </section>
      <section id="education">
        <h2 className="with-icon">
          <GraduationCap aria-hidden="true" /> Education
        </h2>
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
          {cvCertificates.map((item) => (
            <p key={item.href}>
              <a href={item.href}>{item.label}</a>
            </p>
          ))}
          <a className="cv-collection" href="/certificates">
            View all {facts.certificates.length} certificates <ArrowUpRight />
          </a>
        </div>
      </section>
      {facts.award && (
        <section id="award">
          <h2 className="with-icon">
            <Trophy aria-hidden="true" /> Award
          </h2>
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
