"use client";
import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmail({
  email,
  className,
}: {
  email: string;
  className: string;
}) {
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
      <button
        type="button"
        data-slot="button"
        data-variant="outline"
        data-size="lg"
        className={className}
        onClick={copy}
      >
        {state === "Copied" ? (
          <Check data-icon="inline-start" />
        ) : (
          <Copy data-icon="inline-start" />
        )}
        Copy email
      </button>
      <span role="status">{state}</span>
    </div>
  );
}
