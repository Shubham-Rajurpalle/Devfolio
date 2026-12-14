import { useState } from "react";

type Ending = "complete" | "cancel" | "error";

const STEPS = [
  ["POST /v1/generate/stream", "Authenticated request with an Idempotency-Key."],
  ["Reserve credits", "The maximum price is held in one database transaction. Daily caps are checked."],
  ["Retrieve templates", "Nearest templates from pgvector are added to a versioned prompt."],
  ["Stream from the model", "Tokens are forwarded to the browser as Server-Sent Events."],
];

const ENDINGS: Record<Ending, { label: string; title: string; text: string }> = {
  complete: {
    label: "Stream completes",
    title: "Capture what was used",
    text: "Tokens are counted and charged, never above the reserved price. The rest is released and the result is stored.",
  },
  cancel: {
    label: "Client disconnects",
    title: "Cancel and refund",
    text: "Cancellation travels up the same chain: the upstream model call is cancelled and the whole reservation is refunded.",
  },
  error: {
    label: "Provider fails",
    title: "Fail cleanly and refund",
    text: "Before the first token the call may be retried; after it, an error event is sent, the record is marked FAILED and credits return.",
  },
};

export function Lifecycle() {
  const [ending, setEnding] = useState<Ending>("complete");
  const e = ENDINGS[ending];
  return (
    <div className="lab">
      <div className="lab-head">
        <div>
          <h4>Request lifecycle</h4>
          <p>One reactive chain from request to billing. Choose how the stream ends.</p>
        </div>
        <div className="lab-tabs" role="tablist">
          {(Object.keys(ENDINGS) as Ending[]).map((k) => (
            <button key={k} role="tab" aria-selected={ending === k} onClick={() => setEnding(k)}>
              {ENDINGS[k].label}
            </button>
          ))}
        </div>
      </div>
      <ol className="cycle">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            <div>
              <h5>{title}</h5>
              <p>{text}</p>
            </div>
          </li>
        ))}
        <li className={`end ${ending}`} key={ending}>
          <b>05</b>
          <div>
            <h5>{e.title}</h5>
            <p>{e.text}</p>
          </div>
        </li>
      </ol>
    </div>
  );
}
