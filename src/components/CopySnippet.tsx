"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type CopyState = "idle" | "copied" | "manual";

/** Wraps one MDX code fence with a label and a copy button. */
export function CopySnippet({
  kind,
  name,
  children,
}: {
  /** Visible format label, e.g. "HTML". */
  kind: string;
  /** Diagram the snippet belongs to; tells the buttons apart for screen readers. */
  name: string;
  children: ReactNode;
}) {
  const code = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CopyState>("idle");
  const [copies, setCopies] = useState(0);

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state, copies]);

  async function copy() {
    const source = code.current?.querySelector("code");
    if (!source) return;
    try {
      await navigator.clipboard.writeText((source.textContent ?? "").trimEnd());
      setState("copied");
      setCopies((count) => count + 1);
    } catch {
      // Clipboard blocked or unavailable: select the text so the reader can copy it.
      window.getSelection()?.selectAllChildren(source);
      setState("manual");
    }
  }

  return (
    <div className="copy-snippet">
      <div className="copy-snippet__bar">
        <span className="copy-snippet__kind">{kind}</span>
        <button type="button" className="copy-snippet__button" data-state={state} onClick={copy}>
          {state === "copied" ? "Copied" : "Copy"}
          <span className="sr-only">
            {" "}
            {kind} for {name}
          </span>
        </button>
      </div>
      <div
        ref={code}
        className="copy-snippet__code"
        role="region"
        aria-label={`${kind} for ${name}`}
        tabIndex={0}
      >
        {children}
      </div>
      <p className={state === "manual" ? "copy-snippet__note" : "sr-only"} role="status">
        {state === "copied" ? `Copied ${kind} for ${name}` : null}
        {state === "manual" ? "Your browser blocked copying. The text is selected, so you can copy it yourself." : null}
      </p>
    </div>
  );
}
