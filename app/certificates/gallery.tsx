"use client";

import { useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import type { facts } from "@/components/data";
import { CategoryIcon } from "@/components/category-icon";

type Certificate = (typeof facts.certificates)[number];
const image = (item: Certificate, small = false) =>
  `/images/certificates/${item.slug}${small ? "-thumb" : ""}.webp`;

export function CertificateGallery({ items }: { items: Certificate[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : items[index];
  function move(step: number) {
    setIndex((i) =>
      i === null ? null : (i + step + items.length) % items.length,
    );
  }
  return (
    <>
      <ul className="cert-grid" role="list">
        {items.map((item, i) => (
          <li key={item.slug} id={item.slug}>
            <a
              className="cert-preview"
              href={image(item)}
              aria-haspopup="dialog"
              onClick={(event) => {
                if (
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey ||
                  !dialog.current?.showModal
                )
                  return;
                event.preventDefault();
                setIndex(i);
                dialog.current.showModal();
              }}
            >
              <div className="cert-paper">
                <img
                  src={image(item, true)}
                  alt=""
                  width={420}
                  height={325}
                  loading={i < 3 ? "eager" : "lazy"}
                />
                <Maximize2 aria-hidden="true" />
              </div>
              <div className="cert-meta with-icon">
                <CategoryIcon category={item.category} />
                {item.year} · {item.category}
              </div>
              <h2>{item.title}</h2>
              <p>{item.issuer}</p>
            </a>
            {item.source && (
              <a href={item.source.url} className="link">
                {item.source.label} <ArrowUpRight />
              </a>
            )}
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="cert-dialog"
        aria-labelledby="cert-title"
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="cert-view">
          <div className="cert-toolbar">
            <button
              className="icon"
              aria-label="Previous certificate"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <span>
              {(index ?? 0) + 1} / {items.length}
            </span>
            <button
              className="icon"
              aria-label="Next certificate"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
            <button
              className="icon"
              aria-label="Close preview"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {current && (
            <div aria-live="polite" aria-atomic="true">
              <img
                key={current.slug}
                src={image(current)}
                alt={current.title + " certificate"}
              />
              <h2 id="cert-title">{current.title}</h2>
              <p>
                {current.issuer} · {current.year}
              </p>
              <a className="link" href={image(current)}>
                View full size <ArrowUpRight />
              </a>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
