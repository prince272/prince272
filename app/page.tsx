import { Button, buttonVariants } from "@/components/ui/button";
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  MapPin,
  Mail,
  ArrowRight,
  FileText,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  Clapperboard,
  CodeXml,
  GitBranch,
  GraduationCap,
  Network,
  Trophy,
} from "lucide-react";
import {
  cvCertificates,
  facts as f,
  education,
  dateLabel,
  technicalSkills,
} from "@/components/data";
import { Work } from "@/components/work";
import { CopyEmail } from "@/components/copy-email";

export const metadata = { alternates: { canonical: "/" } };
const schema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: f.name,
  url: f.url,
  jobTitle: f.role,
  sameAs: [f.github, f.linkedin],
  homeLocation: { "@type": "Place", name: f.location },
  knowsAbout: technicalSkills,
  award: f.award,
};
const academy = f.projects.find((p) => p.slug === "academy");
export default function Home() {
  const e = f.education,
    job = f.experience[0];
  const milestones = [
    ...f.projects,
    ...job.examples.map((example) => ({ ...example, name: job.company })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <main id="main">
      {(["light", "dark"] as const).map((scheme) => (
        <link
          key={scheme}
          rel="preload"
          as="image"
          type="image/avif"
          fetchPriority="high"
          href={
            scheme === "dark"
              ? "/images/night-phone.avif"
              : "/images/accra-phone.avif"
          }
          media={`(max-width:760px) and (prefers-color-scheme:${scheme})`}
        />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
        }}
      />
      <section className="hero" id="intro" aria-labelledby="name">
        <div className="coast" aria-hidden="true">
          <div className="sky">
            <div className="cloud-window" />
          </div>
          <canvas />
          <picture className="coast-coder">
            <source
              type="image/avif"
              media="(max-width: 760px)"
              srcSet="/images/laptop-400.avif"
            />
            <source
              type="image/avif"
              srcSet="/images/laptop-400.avif 1x, /images/laptop-640.avif 2x"
            />
            <source
              media="(max-width: 760px)"
              srcSet="/images/laptop-400.webp"
            />
            <img
              src="/images/laptop-400.webp"
              srcSet="/images/laptop-400.webp 1x, /images/laptop-640.webp 2x"
              width={400}
              height={400}
              alt=""
              decoding="async"
            />
          </picture>
        </div>
        <div className="wrap heroText">
          <div className="location">
            <img
              src="/images/prince-64.webp"
              width={62}
              height={62}
              srcSet="/images/prince-64.webp 1x, /images/prince-128.webp 2x, /images/prince-192.webp 3x"
              decoding="async"
              alt="Prince Owusu"
            />
            <MapPin />
            {f.location}
          </div>
          <h1 id="name">{f.name}</h1>
          <p className="role">{f.role}</p>
          <p className="intro">{f.intro}</p>
          <div className="actions">
            <Button asChild size="lg">
              <a tabIndex={0} href="#work">
                View work <ArrowDown data-icon="inline-end" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a tabIndex={0} href={f.cv} download>
                <Download data-icon="inline-start" /> Download CV
              </a>
            </Button>
          </div>
        </div>
      </section>
      <section id="experience" className="soft">
        <div className="wrap section split experience">
          <div className="reading employer">
            <h2>Experience</h2>
            <div className="sub with-icon">
              <CalendarDays aria-hidden="true" />
              {dateLabel(job.start)} –{" "}
              {job.end ? dateLabel(job.end) : "Present"}
            </div>
            <h3>
              <a href={job.proof}>
                {job.company} <ArrowUpRight />
              </a>
            </h3>
            <p className="job-title">{job.title}</p>
            <a className="link read-cv" href="/cv">
              <FileText /> View CV <ArrowRight />
            </a>
          </div>
          <div className="reading contributions">
            <p>{job.overview}</p>
            <section className="platform" aria-labelledby="platform-title">
              <h3 className="with-icon" id="platform-title">
                <ChartNoAxesColumn aria-hidden="true" />
                {job.company}’s reported figures
              </h3>
              <div className="reports">
                {job.reports.map((report) => (
                  <a href={report.url} key={report.url}>
                    {report.figures.map(({ value, label }) => (
                      <span key={label}>
                        <strong>{value}</strong> {label}
                      </span>
                    ))}
                    <time dateTime={report.published}>
                      {dateLabel(report.published)} <ArrowUpRight />
                    </time>
                  </a>
                ))}
              </div>
            </section>
            <dl>
              {job.contributions.map(({ title, detail }) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="reading practice">
            <h3 className="with-icon" id="skills">
              <CodeXml aria-hidden="true" /> Technical skills
            </h3>
            <p className="stack">{technicalSkills.join(", ")}</p>
            {milestones.map((item) => {
              const label = (
                <>
                  <time dateTime={item.date}>{dateLabel(item.date)}</time>
                  <span>
                    <strong>{item.skillFocus}</strong>
                    <small>{item.name}</small>
                  </span>
                </>
              );
              return "slug" in item ? (
                <a
                  className="milestone"
                  key={item.slug}
                  href={"/work/" + item.slug + "#decision"}
                >
                  {label}
                  <ArrowRight />
                </a>
              ) : (
                <details key={item.skillFocus}>
                  <summary className="milestone">
                    {label}
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <p>{item.detail}</p>
                </details>
              );
            })}
          </div>
        </div>
      </section>
      <section className="wrap section projects" id="work">
        <div className="heading">
          <h2>Selected work</h2>
          <a tabIndex={0} className="link" href={f.github}>
            <GitBranch aria-hidden="true" /> GitHub <ArrowUpRight />
          </a>
        </div>
        {f.projects.map((p) => (
          <Work key={p.slug} p={p} />
        ))}
      </section>
      <section className="wrap section split" id="about">
        <div>
          <h2>About me</h2>
          <img
            className="portrait"
            src="/images/prince-460.webp"
            width={200}
            height={200}
            loading="lazy"
            alt="Prince Owusu"
          />
        </div>
        <div className="reading">
          <p className="lead">
            I’m a software engineer based in Accra. I like working on the small
            details people notice when something goes wrong, like a second
            download that gives a learner a different certificate number.
          </p>
          <h3 className="with-icon" id="credentials">
            <GraduationCap aria-hidden="true" /> Education
          </h3>
          <p>
            {education(e)}{" "}
            {e.credentialUrl && (
              <a tabIndex={0} href={e.credentialUrl}>
                Credential
              </a>
            )}
          </p>
          {f.qualifications.map((q) => (
            <p key={q}>{q}</p>
          ))}
          {cvCertificates.map((item) => (
            <p key={item.href}>
              <a href={item.href}>{item.label}</a>
            </p>
          ))}
          {f.award && (
            <>
              <h3 className="with-icon" id="news">
                <Trophy aria-hidden="true" /> Award
              </h3>
              <p>
                <a href={academy?.extra}>{f.award}</a>
              </p>
            </>
          )}
          <a
            className="certificate-link"
            id="certificates"
            href="/certificates"
          >
            <span aria-hidden="true">
              {["associate", "aspnet", "academy"].map((slug) => (
                <img
                  key={slug}
                  src={`/images/certificates/${slug}-thumb.webp`}
                  alt=""
                  width={70}
                  height={54}
                  loading="lazy"
                  fetchPriority="low"
                />
              ))}
            </span>
            View all {f.certificates.length} certificates
            <ArrowRight />
          </a>
          <h3 className="with-icon" id="ai-video">
            <Clapperboard aria-hidden="true" /> Outside engineering
          </h3>
          <p>
            I also use AI tools to make{" "}
            <a tabIndex={0} href="https://www.tiktok.com/@pastinpower">
              short videos
            </a>{" "}
            about stories from Ghana.
          </p>
        </div>
      </section>
      <footer id="contact" className="soft">
        <div className="wrap section split">
          <h2>Get in touch</h2>
          <div className="reading">
            <p id="faqs" className="lead">
              I’m open to {f.interests}. Tell me what you’re building and where
              you need help.
            </p>
            <a tabIndex={0} className="email" href={"mailto:" + f.email}>
              <Mail />
              {f.email}
            </a>
            <div className="links">
              <CopyEmail
                email={f.email}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              />
              <a tabIndex={0} className="link" href={f.linkedin}>
                <Network aria-hidden="true" /> LinkedIn <ArrowUpRight />
              </a>
              <a tabIndex={0} className="link" href={f.github}>
                <GitBranch aria-hidden="true" /> GitHub <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
