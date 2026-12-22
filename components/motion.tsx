"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Pause, Play } from "lucide-react";
import { coastScene } from "./coast";

const key = "portfolio-motion";
const changed = "portfolio-motion-change";
const query = "(prefers-reduced-motion: reduce)";
let memory: string | undefined;

function snapshot() {
  if (matchMedia(query).matches) return "reduced";
  if (memory) return memory;
  try {
    return localStorage.getItem(key) === "paused" ? "paused" : "running";
  } catch {
    return "running";
  }
}
function listen(update: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", update);
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  window.addEventListener("pageshow", update);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
    window.removeEventListener("pageshow", update);
  };
}

function observeScene() {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target;
      el.toggleAttribute("data-motion-visible", entry.isIntersecting);
      if (entry.isIntersecting && el.matches(".section, .study")) {
        if (document.documentElement.dataset.motion === "running")
          el.setAttribute("data-arrived", "");
        observer.unobserve(el);
      }
    }
  });
  document
    .querySelectorAll(".coast, .cover, .section, .study")
    .forEach((el) => observer.observe(el));
  const canvas = document.querySelector<HTMLCanvasElement>(".coast canvas");
  const stop = canvas && coastScene(canvas);
  return () => {
    observer.disconnect();
    stop?.();
  };
}

export function MotionButton() {
  const path = usePathname();
  const mode = useSyncExternalStore(listen, snapshot, () => "pending");
  const enabled = path === "/" || path.startsWith("/work/");
  const canAnimate = enabled && (mode === "running" || mode === "paused");
  useEffect(() => {
    document.documentElement.dataset.motion = mode;
    return () => {
      delete document.documentElement.dataset.motion;
    };
  }, [mode]);
  useEffect(() => {
    if (
      canAnimate &&
      "IntersectionObserver" in window &&
      "ResizeObserver" in window
    )
      return observeScene();
  }, [canAnimate, path]);
  function toggle() {
    const next = mode === "running" ? "paused" : "running";
    try {
      localStorage.setItem(key, next);
      memory = undefined;
    } catch {
      memory = next;
    }
    window.dispatchEvent(new Event(changed));
  }
  if (!enabled) return null;
  const label = mode === "paused" ? "Play animations" : "Pause animations";
  return (
    <button
      type="button"
      className="icon motionButton"
      aria-label={label}
      title={label}
      onClick={toggle}
      disabled={!canAnimate}
    >
      {mode === "paused" ? <Play aria-hidden /> : <Pause aria-hidden />}
    </button>
  );
}
