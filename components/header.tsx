"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  House,
  ArrowUpRight,
  Sun,
  Moon,
  Monitor,
  Menu,
  BriefcaseBusiness,
  Mail,
  FileDown,
  Check,
} from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "./ui/sheet";
import { name, cv } from "@/config/facts.json";
import { MotionButton } from "./motion";

const sections = [
  ["intro", "Home"],
  ["work", "Work"],
  ["experience", "Experience"],
  ["about", "About"],
  ["contact", "Contact"],
];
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
export function Header() {
  const path = usePathname(),
    detail = path.startsWith("/work/");
  const [section, setSection] = useState("intro");
  useEffect(() => {
    if (path !== "/") return;
    const update = () => {
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5;
      const current = sections
        .filter(([id]) => {
          const el = document.getElementById(id);
          return (
            el &&
            el.getBoundingClientRect().top <= Math.min(innerHeight * 0.36, 290)
          );
        })
        .at(-1);
      setSection(atEnd ? "contact" : (current?.[0] ?? "intro"));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [path]);
  const active = (id: string) =>
    (detail ? "work" : section) === id ? "location" : undefined;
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
          {sections.slice(0, 4).map(([id, label]) => (
            <a tabIndex={0} key={id} href={"/#" + id} aria-current={active(id)}>
              {label}
            </a>
          ))}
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
            Contact <ArrowUpRight />
          </a>
        </div>
      </div>
      <nav className="dock glass" aria-label="Mobile">
        {[House, BriefcaseBusiness, Mail].map((Icon, i) => {
          const [id, label] = sections[[0, 1, 4][i]];
          return (
            <a tabIndex={0} key={id} aria-current={active(id)} href={"/#" + id}>
              <Icon />
              {label}
            </a>
          );
        })}
        <Sheet>
          <SheetTrigger>
            <Menu />
            Menu
          </SheetTrigger>
          <SheetContent title={name}>
            {sections.slice(1).map(([id, label]) => (
              <SheetClose asChild key={id}>
                <a tabIndex={0} className="row" href={"/#" + id}>
                  {label}
                  <ArrowUpRight className="end" />
                </a>
              </SheetClose>
            ))}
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
