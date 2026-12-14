import { useEffect, useMemo, useRef, useState } from "react";

export type Action = { id: string; group: string; label: string; hint?: string; run: () => void };

function matches(hay: string, needle: string) {
  if (hay.includes(needle)) return true;
  let j = 0;
  for (const c of hay) if (c === needle[j]) j++;
  return j === needle.length;
}

export function Palette({ actions, open, onClose }: { actions: Action[]; open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => matches(`${a.group} ${a.label}`.toLowerCase(), q));
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setIndex(0);
    const t = setTimeout(() => input.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => setIndex(0), [query]);
  useEffect(() => {
    list.current?.querySelector(".on")?.scrollIntoView({ block: "nearest" });
  }, [index]);

  if (!open) return null;

  const go = (a?: Action) => {
    if (!a) return;
    onClose();
    setTimeout(a.run, 40);
  };

  return (
    <div className="pal-back" onMouseDown={onClose}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()}>
        <div className="pal-in">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, run a demo, copy my email…"
            aria-label="Search commands"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => Math.min(shown.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(shown[index]);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
          />
          <kbd>esc</kbd>
        </div>
        <ul className="pal-list" ref={list} role="listbox">
          {shown.map((a, i) => (
            <li
              key={a.id}
              role="option"
              aria-selected={i === index}
              className={i === index ? "on" : ""}
              onMouseMove={() => setIndex(i)}
              onClick={() => go(a)}
            >
              <span className="pal-g">{a.group}</span>
              <span className="pal-l">{a.label}</span>
              {a.hint && <span className="pal-h">{a.hint}</span>}
            </li>
          ))}
          {shown.length === 0 && <li className="pal-empty">Nothing matches “{query}”.</li>}
        </ul>
        <div className="pal-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> run
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
