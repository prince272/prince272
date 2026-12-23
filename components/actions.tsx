"use client";
import { useRef, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import { Button } from "./ui/button";
import { Check, Copy, MousePointerClick } from "lucide-react";

export function CopyEmail({ email }: { email: string }) {
  const [state, set] = useState(""),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      set("Copied");
    } catch {
      set("Select the address above to copy it.");
    }
    timer.current = setTimeout(() => set(""), 4000);
  }
  return (
    <div className="copy">
      <Button type="button" variant="outline" size="lg" onClick={copy}>
        {state === "Copied" ? (
          <Check data-icon="inline-start" />
        ) : (
          <Copy data-icon="inline-start" />
        )}
        Copy email
      </Button>
      <span role="status">{state}</span>
    </div>
  );
}
export function Ripple() {
  const [mode, set] = useState(true);
  function tap(event: React.MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget,
      rect = button.getBoundingClientRect();
    const dot = button.querySelector("i")!;
    dot.style.left =
      (event.detail ? event.clientX - rect.left : rect.width / 2) + "px";
    dot.style.top =
      (event.detail ? event.clientY - rect.top : rect.height / 2) +
      (mode ? 0 : 46) +
      "px";
    if (!dot.animate) return;
    dot.getAnimations().forEach((a) => a.cancel());
    const reduce =
      document.documentElement.dataset.motion !== "running" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    dot.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: reduce ? "scale(1)" : "scale(15)" },
      ],
      { duration: reduce ? 240 : 730, easing: "ease-out" },
    );
  }
  return (
    <div className="demo">
      <ToggleGroup
        aria-label="Position measurement"
        className="options"
        type="multiple"
        variant="outline"
        size="lg"
        value={[mode ? "live" : "cached"]}
        onValueChange={(values) => {
          if (values.length) set(values.at(-1) === "live");
        }}
      >
        <ToggleGroupItem value="cached">Cached position</ToggleGroupItem>
        <ToggleGroupItem value="live">Live position</ToggleGroupItem>
      </ToggleGroup>
      <button className="tap" onClick={tap}>
        <i />
        <MousePointerClick />
        Tap anywhere here
      </button>
      <p aria-live="polite">
        {mode
          ? "The ripple follows your tap."
          : "After a simulated 46 px scroll, the ripple starts 46 px too low."}
      </p>
    </div>
  );
}
export function Template() {
  const [clients, setClients] = useState<string[]>([]);
  return (
    <div className="demo">
      <ToggleGroup
        aria-label="Included clients"
        className="options"
        type="multiple"
        variant="outline"
        size="lg"
        value={clients}
        onValueChange={setClients}
      >
        <ToggleGroupItem value="web">Next.js</ToggleGroupItem>
        <ToggleGroupItem value="mobile">Expo</ToggleGroupItem>
      </ToggleGroup>
      <pre aria-live="polite">
        {[
          "Example.WebApi",
          clients.includes("web") && "Example.NextApp",
          clients.includes("mobile") && "Example.ExpoApp",
        ]
          .filter(Boolean)
          .join("\n")}
      </pre>
      <p>
        Folder preview based on the four layouts generated from version 2.0.3.
      </p>
    </div>
  );
}
