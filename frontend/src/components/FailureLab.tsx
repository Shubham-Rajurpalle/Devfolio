import { useEffect, useRef, useState } from "react";
import { sleep } from "../hooks";
import { react, type Mood } from "./Me";

const REACT: Record<string, [Mood, string]> = {
  normal: ["happy", "Charged once. Webhook signed ✓"],
  duplicate: ["smug", "Nice try. Still one charge 😏"],
  burst: ["laughing", "429 for the extra ten 😄"],
  timeout: ["happy", "Reconciled. Nobody paid twice."],
};

const NODES: [string, string][] = [
  ["Client", "Client"],
  ["Rate limiter", "Limiter"],
  ["Idempotency", "Idem."],
  ["Database", "DB"],
  ["Bank", "Bank"],
  ["Webhooks", "Hooks"],
];
type Tone = "req" | "ok" | "warn" | "err" | "note";
type Entry = { id: number; tone: Tone; text: string };
type Step = { at: number; tone: Tone; text: string; ms?: number; charges?: number; rejected?: number };

const SCENARIOS: { id: string; label: string; outcome: string; steps: Step[] }[] = [
  {
    id: "normal",
    label: "Successful payment",
    outcome: "Captured once. The merchant is notified with a signed webhook.",
    steps: [
      { at: 0, tone: "req", text: "POST /api/v1/payments  amount=49900  Idempotency-Key: ord_1001" },
      { at: 1, tone: "ok", text: "token bucket: allowed (19 of 20 remaining)" },
      { at: 2, tone: "ok", text: "key claimed (INSERT … ON CONFLICT DO NOTHING → 1 row)" },
      { at: 3, tone: "ok", text: "payment committed as PROCESSING" },
      { at: 4, tone: "ok", text: "bank, outside any transaction: approved → AUTHORIZED", ms: 800 },
      { at: 0, tone: "req", text: "POST /api/v1/payments/{id}/capture" },
      { at: 3, tone: "ok", text: "committed as CAPTURE_PENDING" },
      { at: 4, tone: "ok", text: "bank: captured", ms: 700 },
      { at: 3, tone: "ok", text: "CAPTURED + outbox event in one transaction", charges: 1 },
      { at: 5, tone: "ok", text: "webhook delivered · PayForge-Signature: t=…,v1=…", ms: 200 },
    ],
  },
  {
    id: "duplicate",
    label: "Duplicate request",
    outcome: "Two identical requests, one charge. The retry receives the stored response.",
    steps: [
      { at: 0, tone: "req", text: "request A  Idempotency-Key: ord_1002", ms: 350 },
      { at: 0, tone: "req", text: "request B  same key, 80 ms later", ms: 350 },
      { at: 2, tone: "ok", text: "A claims the key" },
      { at: 2, tone: "warn", text: "B → 409 Conflict (key in progress)", rejected: 1, ms: 800 },
      { at: 4, tone: "ok", text: "A: bank approved", ms: 700 },
      { at: 3, tone: "ok", text: "A → 201 Created; response stored with the key", charges: 1 },
      { at: 0, tone: "req", text: "B retries with the same key" },
      { at: 2, tone: "ok", text: "B → stored 201 replayed; bank not called", ms: 200 },
    ],
  },
  {
    id: "burst",
    label: "Traffic burst",
    outcome: "20 served, 10 rejected with 429 and Retry-After. Other merchants are unaffected.",
    steps: [
      { at: 0, tone: "req", text: "30 requests in one burst (plan: capacity 20, refill 5/s)", ms: 400 },
      { at: 1, tone: "ok", text: "requests 1–20 allowed; bucket now empty", ms: 700 },
      { at: 1, tone: "err", text: "requests 21–30 → 429 Too Many Requests · Retry-After: 1", rejected: 10, ms: 700 },
      { at: 1, tone: "note", text: "one Lua script per request: check and take a token atomically", ms: 900 },
      { at: 1, tone: "ok", text: "after 1 s: 5 tokens refilled", ms: 200 },
    ],
  },
  {
    id: "timeout",
    label: "Bank timeout",
    outcome: "The outcome was unknown, not failed. Reconciliation asked the bank instead of retrying.",
    steps: [
      { at: 0, tone: "req", text: "POST /api/v1/payments  Idempotency-Key: ord_1003" },
      { at: 3, tone: "ok", text: "committed as PROCESSING before calling the bank" },
      { at: 4, tone: "warn", text: "bank: no response …", ms: 1100 },
      { at: 4, tone: "err", text: "timeout: did money move? unknown", ms: 900 },
      { at: 3, tone: "note", text: "payment stays PROCESSING; no blind retry (it could double-charge)", ms: 1100 },
      { at: 4, tone: "req", text: "reconciliation: status query to the bank", ms: 900 },
      { at: 4, tone: "ok", text: "bank: approved" },
      { at: 3, tone: "ok", text: "PROCESSING → AUTHORIZED; ledger matches the bank", charges: 1, ms: 200 },
    ],
  },
];

export function FailureLab() {
  const [active, setActive] = useState<string | null>(null);
  const [lit, setLit] = useState<{ at: number; tone: Tone }>({ at: -1, tone: "ok" });
  const [log, setLog] = useState<Entry[]>([]);
  const [charges, setCharges] = useState(0);
  const [rejected, setRejected] = useState(0);
  const [done, setDone] = useState<string | null>(null);
  const run = useRef(0);
  const ids = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log]);
  useEffect(() => () => void run.current++, []);
  useEffect(() => {
    const onRun = (e: Event) => play((e as CustomEvent<string>).detail);
    window.addEventListener("payforge:run", onRun);
    return () => window.removeEventListener("payforge:run", onRun);
  });

  async function play(id: string) {
    const me = ++run.current;
    const scenario = SCENARIOS.find((s) => s.id === id)!;
    setActive(id);
    setLog([]);
    setCharges(0);
    setRejected(0);
    setDone(null);
    react("thinking", "Let's see what happens…");
    for (const step of scenario.steps) {
      if (run.current !== me) return;
      setLit({ at: step.at, tone: step.tone });
      setLog((all) => [...all, { id: ++ids.current, tone: step.tone, text: step.text }]);
      if (step.charges !== undefined) setCharges(step.charges);
      if (step.rejected !== undefined) setRejected((r) => r + step.rejected!);
      if (step.tone === "err" && id === "timeout") react("shocked", "The bank went silent!");
      if (step.tone === "warn" && id === "duplicate") react("surprised", "Same key twice?!");
      await sleep(step.ms ?? 600);
    }
    if (run.current === me) {
      setLit({ at: -1, tone: "ok" });
      setDone(scenario.outcome);
      react(...REACT[id]);
    }
  }

  return (
    <div className="lab">
      <div className="panel-head">
        <div>
          <h4>Try to break it</h4>
          <p>Pick an attack. Each one replays how PayForge responds, step by step, in your browser.</p>
        </div>
        <div className="lab-tabs" role="tablist">
          {SCENARIOS.map((s) => (
            <button key={s.id} role="tab" aria-selected={active === s.id} onClick={() => play(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <ol className="lab-path">
        {NODES.map(([name, short], i) => (
          <li key={name} className={lit.at === i ? `on ${lit.tone}` : ""}>
            <i />
            <span className="long">{name}</span>
            <span className="short" aria-hidden="true">{short}</span>
          </li>
        ))}
      </ol>

      <div className="lab-body">
        <div className="lab-log" ref={logRef} aria-live="polite">
          {log.length === 0 && <p className="note">Select a scenario above.</p>}
          {log.map((e) => (
            <p key={e.id} className={e.tone}>
              {e.text}
            </p>
          ))}
        </div>
        <dl className="lab-stats">
          <div>
            <dt>Charges</dt>
            <dd>{charges}</dd>
          </div>
          <div>
            <dt>Rejected</dt>
            <dd>{rejected}</dd>
          </div>
        </dl>
      </div>
      <p className={`lab-outcome ${done ? "show" : ""}`}>{done ?? " "}</p>
    </div>
  );
}
