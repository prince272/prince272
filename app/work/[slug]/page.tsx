import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download, Mail } from "lucide-react";
import { facts as f } from "@/components/data";
import { Ripple, Template } from "@/components/actions";
import { Cover, ProjectMeta } from "@/components/work";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return f.projects.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
async function project({ params }: Props) {
  const { slug } = await params;
  return f.projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await project(props);
  const title = p.name + " | " + f.name,
    description = p.summary,
    url = "/work/" + p.slug,
    images = [
      {
        url: "/images/" + p.slug + "-1200.webp",
        alt: p.alt,
        width: 1200,
        height: 720,
      },
    ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
export default async function Case(props: Props) {
  const p = await project(props);
  return (
    <main id="main" className="wrap detail">
      <a tabIndex={0} className="link" href={"/#" + p.slug}>
        <ArrowLeft />
        Selected work
      </a>
      <div className="caseTitle">
        <div>
          <ProjectMeta p={p} />
          <h1>{p.name}</h1>
          <p className="lead">{p.summary}</p>
          <p className="stack">{p.skills.join(" / ")}</p>
          <a tabIndex={0} className="pill primary" href={p.proof}>
            {p.label}
            <ArrowUpRight />
          </a>
        </div>
        <Cover p={p} eager />
      </div>
      <div className="split study" id="decision">
        <h2>{p.title}</h2>
        <div className="reading">
          <p>{p.problem}</p>
          <h3>What I changed</h3>
          <p>{p.decision}</p>
          {p.slug === "heroui-native" && (
            <>
              <h3>Try the difference</h3>
              <p>
                This web example simulates a tap after a scroll. The original
                React Native demo is in the pull request.
              </p>
              <Ripple />
            </>
          )}
          {p.slug === "nextsolution" && (
            <>
              <h3>Choose the clients</h3>
              <Template />
            </>
          )}
          <h3>What changed for users</h3>
          <p>{p.result}</p>
          <div className="links">
            <a tabIndex={0} className="link" href={p.code}>
              {p.codeLabel} <ArrowUpRight />
            </a>
            <a tabIndex={0} className="link" href={p.extra}>
              {p.extraLabel} <ArrowUpRight />
            </a>
            {p.implementation && (
              <a className="link" href={p.implementation.url}>
                {p.implementation.label} <ArrowUpRight />
              </a>
            )}
          </div>
          {p.slug === "academy" && (
            <figure>
              <img
                src="/images/checkpoint.webp"
                width="1920"
                height="931"
                alt="A learner answers an HTML question correctly and can continue to the next lesson."
                loading="lazy"
              />
              <figcaption>
                One of the checkpoints in Academy of Ours.
              </figcaption>
            </figure>
          )}
          {p.slug === "heroui-native" && (
            <figure className="phone">
              <img
                src="/images/press.jpg"
                width="280"
                height="518"
                alt="The Pressable Feedback example screen with highlight, ripple and custom color options."
                loading="lazy"
              />
              <figcaption>
                Frame from{" "}
                <a tabIndex={0} href={p.proof}>
                  my submitted demo
                </a>
                .
              </figcaption>
            </figure>
          )}
        </div>
      </div>
      <div className="actions">
        <a tabIndex={0} href="/#work" className="link">
          <ArrowLeft />
          All work
        </a>
        <a tabIndex={0} className="pill line" href={f.cv} download>
          <Download />
          Download CV
        </a>
        <a tabIndex={0} className="pill primary" href={"mailto:" + f.email}>
          <Mail />
          Contact me
        </a>
      </div>
    </main>
  );
}
