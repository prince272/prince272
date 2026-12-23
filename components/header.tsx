"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  House,
  FolderOpen,
  UserRound,
  FileBadge,
  Sun,
  Moon,
  Monitor,
  Menu,
  BriefcaseBusiness,
  Mail,
  FileDown,
  FileText,
  Check,
} from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "./ui/sheet";
import { MotionButton } from "./motion";

const sections = [
  ["intro", "Home", House],
  ["experience", "Experience", BriefcaseBusiness],
  ["work", "Work", FolderOpen],
  ["about", "About", UserRound],
  ["contact", "Contact", Mail],
] as const;

const dock = sections.filter(
  ([id]) => id === "intro" || id === "work" || id === "contact",
);
function Appearance() {
  const { theme, setTheme } = useTheme();
  return (
    <Sheet>
      <SheetTrigger className="icon theme" aria-label="Choose theme">
        <Sun className="day" />
        <Moon className="night" />
      </SheetTrigger>
      <SheetContent title="Appearance">
        {["System", "Light", "Dark"].map((item, i) => {
          const Icon = [Monitor, Sun, Moon][i],
            current = theme === item.toLowerCase();
          return (
            <SheetClose asChild key={item}>
              <button
                className="row"
                aria-pressed={current}
                onClick={() => setTheme(item.toLowerCase())}
              >
                <Icon />
                {item}
                {current && <Check className="end" />}
              </button>
            </SheetClose>
          );
        })}
      </SheetContent>
    </Sheet>
  );
}
export function Header({ name, cv }: { name: string; cv: string }) {
  const path = usePathname();
  const [section, setSection] = useState("intro");
  useEffect(() => {
    if (path !== "/") return;
    // Section geometry changes on reflow, not on every scroll event.
    const targets = sections.map(([id]) => document.getElementById(id));
    let thresholds: number[];
    let last = "";
    function update() {
      const y = window.scrollY;
      let index = sections.length - 1;
      while (index > 0 && y < thresholds[index]) index--;
      const current = sections[index][0];
      if (current !== last) {
        last = current;
        setSection(current);
      }
    }
    function measure() {
      const offset = window.scrollY - Math.min(window.innerHeight * 0.36, 290);
      thresholds = targets.map((el) =>
        el ? el.getBoundingClientRect().top + offset : Infinity,
      );
      // A short footer can reach the bottom before it crosses the threshold.
      const end =
        document.documentElement.scrollHeight - window.innerHeight - 5;
      const footer = thresholds.length - 1;
      thresholds[footer] = Math.min(thresholds[footer], end);
      update();
    }
    measure();
    const sizes =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    for (const el of targets) if (el) sizes?.observe(el);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      sizes?.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [path]);
  const current = path === "/" ? section : path.split("/")[1];
  const active = (id: string) => (current === id ? "location" : undefined);
  return (
    <header>
      <div className="top glass">
        <a
          tabIndex={0}
          href="/#intro"
          className="brand"
          aria-label={name + " home"}
        >
          <img src="/favicon.svg" width={36} height={36} alt="" />
          <span>{name}</span>
        </a>
        <nav className="nav" aria-label="Main">
          {sections.slice(0, 4).map(([id, label, Icon]) => (
            <a tabIndex={0} key={id} href={"/#" + id} aria-current={active(id)}>
              <Icon aria-hidden="true" />
              {label}
            </a>
          ))}
          <a href="/certificates" aria-current={active("certificates")}>
            <FileBadge aria-hidden="true" />
            Certificates
          </a>
          <a href="/cv" aria-current={active("cv")}>
            <FileText aria-hidden="true" />
            CV
          </a>
        </nav>
        <div className="tools">
          <MotionButton />
          <Appearance />
          <a
            tabIndex={0}
            className="pill primary"
            href="/#contact"
            aria-current={active("contact")}
          >
            <Mail aria-hidden="true" /> Contact
          </a>
        </div>
      </div>
      <nav className="dock glass" aria-label="Mobile">
        {dock.map(([id, label, Icon]) => (
          <a tabIndex={0} key={id} aria-current={active(id)} href={"/#" + id}>
            <Icon aria-hidden="true" />
            {label}
          </a>
        ))}
        <Sheet>
          <SheetTrigger>
            <Menu />
            Menu
          </SheetTrigger>
          <SheetContent title={name}>
            {sections.slice(1).map(([id, label, Icon]) => (
              <SheetClose asChild key={id}>
                <a
                  tabIndex={0}
                  className="row"
                  href={"/#" + id}
                  aria-current={active(id)}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </a>
              </SheetClose>
            ))}
            <SheetClose asChild>
              <a
                href="/certificates"
                className="row"
                aria-current={active("certificates")}
              >
                <FileBadge aria-hidden="true" />
                Certificates
              </a>
            </SheetClose>
            <SheetClose asChild>
              <a href="/cv" className="row" aria-current={active("cv")}>
                <FileText />
                View CV
              </a>
            </SheetClose>
            <SheetClose asChild>
              <a tabIndex={0} href={cv} className="row" download>
                <FileDown />
                Download CV
              </a>
            </SheetClose>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
