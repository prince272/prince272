import { ArrowUpRight, ArrowRight } from "lucide-react";
import { type Project, dateLabel } from "./data";
import { CategoryIcon } from "./category-icon";
import "./covers.css";

export function ProjectMeta({ p }: { p: Project }) {
  return (
    <div className="sub with-icon">
      <CategoryIcon category={p.category} />
      {p.category} · <time dateTime={p.date}>{dateLabel(p.date)}</time>
    </div>
  );
}

export function Cover({ p, eager = false }: { p: Project; eager?: boolean }) {
  const base = "/images/" + p.slug + "-";
  return (
    <span className="cover" data-project={p.slug}>
      <img
        className="cover-poster"
        alt={p.alt}
        width="1200"
        height="720"
        src={base + "640.webp"}
        srcSet={`${base}640.webp 640w, ${base}768.webp 768w, ${base}1200.webp 1200w`}
        sizes="(max-width: 760px) 88vw, (max-width: 1260px) 43vw, 550px"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "low"}
        decoding="async"
      />
      <span className="cover-layer" aria-hidden="true">
        <span className="cover-capture" />
      </span>
    </span>
  );
}
export function Work({ p }: { p: Project }) {
  const url = "/work/" + p.slug;
  return (
    <article className="work" id={p.slug}>
      <a
        href={url}
        className="art"
        aria-label={"Explore " + p.name}
        tabIndex={-1}
      >
        <Cover p={p} />
      </a>
      <div>
        <ProjectMeta p={p} />
        <h3>
          <a tabIndex={0} href={url}>
            {p.name}
          </a>
        </h3>
        <p>{p.summary}</p>
        <p className="stack">{p.skills.join("  /  ")}</p>
        <div className="links">
          <a tabIndex={0} className="link" href={url}>
            View project <ArrowRight />
          </a>
          <a tabIndex={0} className="link muted" href={p.proof}>
            {p.label} <ArrowUpRight />
          </a>
          <a className="link muted" href={p.code}>
            {p.codeLabel} <ArrowUpRight />
          </a>
        </div>
      </div>
    </article>
  );
}
