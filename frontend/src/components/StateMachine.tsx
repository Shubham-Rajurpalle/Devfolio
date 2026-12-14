import { useEffect, useRef, useState } from "react";
import { sleep } from "../hooks";
import { react } from "./Me";

/* Copied from PayForge's PaymentStatus enum: the table IS the state machine. */
type S =
  | "INITIATED" | "REQUIRES_ACTION" | "PROCESSING" | "AUTHORIZED" | "CAPTURE_PENDING" | "CAPTURED"
  | "REFUND_INITIATED" | "PARTIALLY_REFUNDED" | "REFUNDED" | "SETTLED" | "VOID_PENDING" | "VOIDED"
  | "FAILED" | "DISPUTED" | "DISPUTE_WON" | "DISPUTE_LOST";

const ALLOWED: Record<S, S[]> = {
  INITIATED: ["PROCESSING", "REQUIRES_ACTION", "FAILED"],
  REQUIRES_ACTION: ["PROCESSING", "FAILED"],
  PROCESSING: ["AUTHORIZED", "FAILED"],
  AUTHORIZED: ["CAPTURE_PENDING", "VOID_PENDING", "FAILED"],
  CAPTURE_PENDING: ["CAPTURED", "AUTHORIZED"],
  VOID_PENDING: ["VOIDED", "AUTHORIZED"],
  CAPTURED: ["REFUND_INITIATED", "SETTLED", "DISPUTED"],
  REFUND_INITIATED: ["REFUNDED", "PARTIALLY_REFUNDED", "CAPTURED", "SETTLED"],
  PARTIALLY_REFUNDED: ["REFUND_INITIATED", "SETTLED", "DISPUTED"],
  REFUNDED: ["DISPUTED"],
  SETTLED: ["REFUND_INITIATED", "DISPUTED"],
  DISPUTED: ["DISPUTE_WON", "DISPUTE_LOST"],
  VOIDED: [],
  FAILED: [],
  DISPUTE_WON: [],
  DISPUTE_LOST: [],
};

const ABOUT: Record<S, string> = {
  INITIATED: "Created in our database; nothing sent to the bank yet.",
  REQUIRES_ACTION: "Waiting for the cardholder to pass a 3-D Secure challenge. The bank has not been called.",
  PROCESSING: "The authorization request is with the bank.",
  AUTHORIZED: "The bank reserved the money on the card. Nothing has moved yet.",
  CAPTURE_PENDING: "A capture request is with the bank.",
  CAPTURED: "The reserved money was taken.",
  REFUND_INITIATED: "A refund request is with the bank.",
  PARTIALLY_REFUNDED: "Some, but not all, of the captured amount was returned.",
  REFUNDED: "The whole captured amount was returned.",
  SETTLED: "The bank paid the money out to the merchant.",
  VOID_PENDING: "A request to release the authorization is with the bank.",
  VOIDED: "The authorization was released before capture. No money moved.",
  FAILED: "Declined or errored before capture. No money moved.",
  DISPUTED: "The cardholder challenged the charge with their bank (a chargeback).",
  DISPUTE_WON: "The dispute was decided for the merchant.",
  DISPUTE_LOST: "The dispute was decided for the cardholder.",
};

const COLS: S[][] = [
  ["INITIATED", "REQUIRES_ACTION"],
  ["PROCESSING", "FAILED"],
  ["AUTHORIZED", "VOID_PENDING", "VOIDED"],
  ["CAPTURE_PENDING", "CAPTURED"],
  ["SETTLED", "REFUND_INITIATED", "PARTIALLY_REFUNDED", "REFUNDED"],
  ["DISPUTED", "DISPUTE_WON", "DISPUTE_LOST"],
];
const PENDING = new Set<S>(["PROCESSING", "CAPTURE_PENDING", "VOID_PENDING", "REFUND_INITIATED"]);
const HAPPY: S[] = ["INITIATED", "PROCESSING", "AUTHORIZED", "CAPTURE_PENDING", "CAPTURED", "SETTLED"];

export function StateMachine() {
  const [sel, setSel] = useState<S>("AUTHORIZED");
  const [trail, setTrail] = useState<S[]>([]);
  const run = useRef(0);
  useEffect(() => () => void run.current++, []);

  const next = new Set(ALLOWED[sel]);
  const pick = (s: S) => {
    run.current++;
    setTrail([]);
    setSel(s);
  };
  async function walk() {
    const me = ++run.current;
    setTrail([]);
    react("smug", "Every step is a legal move.");
    for (const s of HAPPY) {
      if (run.current !== me) return;
      setSel(s);
      setTrail((t) => [...t, s]);
      await sleep(850);
    }
  }

  return (
    <div className="sm">
      <div className="panel-head">
        <div>
          <h4>16 states. One table. No illegal moves.</h4>
          <p>Click any state to see where it may go next. Every other move throws and returns 409.</p>
        </div>
        <button className="btn ghost sm" onClick={walk}>
          ▶ Walk a payment
        </button>
      </div>

      <div className="sm-grid">
        {COLS.map((col, c) => (
          <div className="sm-col" key={c}>
            {col.map((s) => {
              const cls = s === sel ? "sel" : trail.includes(s) ? "trail" : next.has(s) ? "next" : "dim";
              return (
                <button key={s} className={`st ${cls}`} onClick={() => pick(s)} aria-pressed={s === sel}>
                  {PENDING.has(s) && <i className="pend" title="Outcome unknown until the bank answers" />}
                  {s}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sm-info" key={sel}>
        <code>{sel}</code>
        <p>{ABOUT[sel]}</p>
        <p className="mono sm-next">
          {ALLOWED[sel].length ? <>→ {ALLOWED[sel].join("  ·  ")}</> : "terminal: nothing may follow"}
        </p>
        {sel === "AUTHORIZED" && (
          <p className="why">
            There is no direct AUTHORIZED → CAPTURED. The pending state in between is what makes “we asked the bank but never
            heard back” visible and recoverable.
          </p>
        )}
        {PENDING.has(sel) && (
          <p className="why">Saved and committed before the bank is called, so a timeout or crash leaves an exact question to ask the bank.</p>
        )}
        {sel === "REFUND_INITIATED" && (
          <p className="why">A refund can never end in FAILED: the money was captured, and FAILED would claim none ever moved.</p>
        )}
      </div>

      <div className="sm-legend">
        <span>
          <i className="l-sel" /> selected
        </span>
        <span>
          <i className="l-next" /> allowed next
        </span>
        <span>
          <i className="pend" /> waiting on the bank
        </span>
      </div>
    </div>
  );
}
