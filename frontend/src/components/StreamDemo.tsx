import { useEffect, useRef, useState } from "react";
import { sleep } from "../hooks";
import { react } from "./Me";

const CODE = `@RestController
@RequestMapping("/api/todos")
class TodoController {

    private final TodoRepository repo;

    TodoController(TodoRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    Flux<Todo> all() {
        return repo.findAll();
    }

    @PostMapping
    Mono<Todo> create(@Valid @RequestBody Todo todo) {
        return repo.save(todo);
    }
}`;

const TEMPLATES: [string, string][] = [
  ["rest-crud-webflux", "0.91"],
  ["bean-validation", "0.86"],
  ["r2dbc-repository", "0.83"],
];

type Phase = "idle" | "reserve" | "retrieve" | "stream" | "done" | "cancelled" | "failed";
type Stop = null | "cancel" | "fail";
const PRICE = 5;
const START = 20;

const RX = /(@\w+)|("[^"]*")|\b(class|private|final|return|this|new)\b|\b([A-Z]\w*)\b/g;
function highlight(src: string) {
  const esc = src.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(RX, (m, ann, str, kw, type) =>
    ann ? `<i class="t-a">${m}</i>` : str ? `<i class="t-s">${m}</i>` : kw ? `<i class="t-k">${m}</i>` : type ? `<i class="t-t">${m}</i>` : m,
  );
}

export function StreamDemo() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [balance, setBalance] = useState(START);
  const [reserved, setReserved] = useState(0);
  const [out, setOut] = useState("");
  const [tpl, setTpl] = useState(0);
  const [events, setEvents] = useState<{ id: number; tone: string; text: string }[]>([]);
  const run = useRef(0);
  const ids = useRef(0);
  const stop = useRef<Stop>(null);
  const codeRef = useRef<HTMLPreElement>(null);

  useEffect(() => () => void run.current++, []);
  useEffect(() => {
    codeRef.current?.scrollTo({ top: codeRef.current.scrollHeight });
  }, [out]);
  useEffect(() => {
    const onRun = () => generate();
    window.addEventListener("forgeai:run", onRun);
    return () => window.removeEventListener("forgeai:run", onRun);
  });

  const ev = (tone: string, text: string) => setEvents((e) => [...e.slice(-4), { id: ++ids.current, tone, text }]);

  async function generate() {
    const me = ++run.current;
    stop.current = null;
    let bal = balance;
    setOut("");
    setTpl(0);
    setEvents([]);
    if (bal < PRICE) {
      bal = START;
      ev("note", `demo credits topped up to ${START}`);
    }
    setPhase("reserve");
    react("thinking", "Writing your code…");
    ev("req", "POST /v1/generate/stream · Idempotency-Key: gen_8c1d");
    await sleep(550);
    if (run.current !== me) return;
    setBalance(bal - PRICE);
    setReserved(PRICE);
    ev("ok", `reserved ${PRICE} credits (the maximum price) in one transaction`);
    await sleep(650);
    if (run.current !== me) return;
    setPhase("retrieve");
    for (let k = 1; k <= TEMPLATES.length; k++) {
      await sleep(280);
      if (run.current !== me) return;
      setTpl(k);
    }
    ev("ok", "3 nearest templates from pgvector added to a versioned prompt");
    await sleep(450);
    if (run.current !== me) return;
    setPhase("stream");
    let i = 0;
    while (i < CODE.length) {
      if (run.current !== me) return;
      if (stop.current) break;
      i = Math.min(CODE.length, i + 2 + Math.floor(Math.random() * 4));
      setOut(CODE.slice(0, i));
      await sleep(26);
    }
    if (run.current !== me) return;
    setReserved(0);
    if (stop.current === "cancel") {
      setPhase("cancelled");
      react("worried", "You left? Credits refunded.");
      setBalance(bal);
      ev("warn", "client disconnected → cancel travels upstream, model call stopped");
      ev("ok", `reservation refunded: +${PRICE} credits`);
    } else if (stop.current === "fail") {
      setPhase("failed");
      react("shocked", "Provider died. Refund sent.");
      setBalance(bal);
      ev("err", "provider error after the first token → event: error sent");
      ev("ok", `record marked FAILED · +${PRICE} credits refunded`);
    } else {
      setPhase("done");
      react("happy", "Done. Charged only what I used.");
      setBalance(bal - 3);
      ev("ok", `stream complete · charged 3 used credits, released ${PRICE - 3}`);
    }
  }

  const busy = phase === "reserve" || phase === "retrieve" || phase === "stream";
  const at = { idle: -1, reserve: 1, retrieve: 2, stream: 3, done: 5, cancelled: 5, failed: 5 }[phase];
  const last =
    phase === "cancelled" ? "Cancel and refund" : phase === "failed" ? "Fail cleanly and refund" : "Capture only what was used";
  const steps = ["Request", "Reserve credits", "Retrieve templates", "Stream tokens", last];

  return (
    <div className="sd">
      <div className="panel-head">
        <div>
          <h4>Generate code, then pull the plug</h4>
          <p>Simulated in your browser. Disconnect or kill the provider mid-stream and watch the credits come back.</p>
        </div>
        <div className="sd-actions">
          {phase === "stream" ? (
            <>
              <button className="btn warn sm" onClick={() => (stop.current = "cancel")}>
                ✕ Disconnect client
              </button>
              <button className="btn err sm" onClick={() => (stop.current = "fail")}>
                ⚡ Kill provider
              </button>
            </>
          ) : (
            <button className="btn primary sm" onClick={generate} disabled={busy}>
              {busy ? "Working…" : phase === "idle" ? "▶ Generate" : "↻ Generate again"}
            </button>
          )}
        </div>
      </div>

      <div className="sd-grid">
        <div className="sd-left">
          <div className="sd-prompt mono">
            <span>prompt</span> A todo REST API with validation
          </div>
          <ol className="sd-steps">
            {steps.map((s, k) => (
              <li key={k} className={k < at ? "done" : k === at ? "now" : ""}>
                <b>{k < at ? "✓" : String(k + 1).padStart(2, "0")}</b>
                {s}
              </li>
            ))}
          </ol>
          <div className="sd-credits">
            <div className="sd-meter">
              <i className="bal" style={{ width: `${(balance / START) * 100}%` }} />
              <i className="res" style={{ width: `${(reserved / START) * 100}%` }} />
            </div>
            <p className="mono">
              <span>
                credits <b>{balance}</b>
              </span>
              <span className={reserved ? "on" : ""}>reserved {reserved}</span>
            </p>
          </div>
          <div className="sd-events">
            {events.length === 0 && <p className="note">Press Generate to start.</p>}
            {events.map((e) => (
              <p key={e.id} className={e.tone}>
                {e.text}
              </p>
            ))}
          </div>
        </div>

        <div className="sd-right">
          <div className="sd-tpl">
            {TEMPLATES.map(([name, score], k) => (
              <span key={name} className={k < tpl ? "on" : ""}>
                {name} <b>{score}</b>
              </span>
            ))}
          </div>
          <pre ref={codeRef} className={`sd-code ${phase}`}>
            <code dangerouslySetInnerHTML={{ __html: highlight(out) }} />
            {phase === "stream" && <span className="caret" />}
            {phase === "idle" && <span className="sd-empty">// generated code streams here, token by token</span>}
          </pre>
        </div>
      </div>
    </div>
  );
}
