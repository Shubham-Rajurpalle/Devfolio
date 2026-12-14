import { useEffect, useRef, useState } from "react";
import { Avatar, type Mood } from "./Avatar";
import { PAYFORGE_URL } from "../data";
import { sleep } from "../hooks";

const STAGES = ["Client", "Rate limit", "Idempotency", "Database", "Bank", "Webhook"] as const;
type Tone = "req" | "ok" | "warn" | "bad" | "info";
type Line = { id: number; tone: Tone; text: string };
type Scenario = "pay" | "double" | "spam" | "timeout";

const BUCKET = 20;

const SCENARIOS: { id: Scenario; label: string; hint: string }[] = [
  { id: "pay", label: "Pay ₹499", hint: "The happy path" },
  { id: "double", label: "Double-click Pay", hint: "Same request twice" },
  { id: "spam", label: "Spam 30 requests", hint: "Hammer the API" },
  { id: "timeout", label: "Bank goes silent", hint: "The hard one" },
];

export function PayForge() {
  const [running, setRunning] = useState<Scenario | null>(null);
  const [stage, setStage] = useState<{ at: number; tone: Tone }>({ at: -1, tone: "ok" });
  const [lines, setLines] = useState<Line[]>([]);
  const [charged, setCharged] = useState(0);
  const [rejected, setRejected] = useState(0);
  const [tokens, setTokens] = useState(BUCKET);
  const [face, setFace] = useState<[Mood, string]>(["deadpan", "Go on. Press something."]);
  const runId = useRef(0);
  const lineId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  // Leaving the page must stop a scenario that is still sleeping.
  useEffect(() => () => void runId.current++, []);

  async function run(scenario: Scenario) {
    const id = ++runId.current;
    const alive = () => runId.current === id;
    const wait = async (ms: number) => {
      await sleep(ms);
      if (!alive()) throw new Error("replaced");
    };
    const log = (tone: Tone, text: string) => setLines((all) => [...all, { id: ++lineId.current, tone, text }]);
    const go = async (at: number, tone: Tone, text: string, ms = 650) => {
      setStage({ at, tone });
      log(tone, text);
      await wait(ms);
    };

    setRunning(scenario);
    setLines([]);
    setCharged(0);
    setRejected(0);
    setTokens(BUCKET);
    setStage({ at: -1, tone: "ok" });

    try {
      if (scenario === "pay") {
        setFace(["thinking", "Watch every stop it makes."]);
        await go(0, "req", "POST /api/v1/payments  ₹499  Idempotency-Key: order-1001");
        setTokens(BUCKET - 1);
        await go(1, "ok", "rate limit: token taken, 19 of 20 left");
        await go(2, "ok", "idempotency: new key, claimed");
        await go(3, "ok", "payment saved as PROCESSING and committed");
        await go(4, "ok", "bank (outside any DB transaction): approved → AUTHORIZED", 900);
        await go(0, "req", "POST /api/v1/payments/{id}/capture");
        await go(3, "ok", "CAPTURE_PENDING committed");
        await go(4, "ok", "bank: money taken", 800);
        await go(3, "ok", "CAPTURED + event written in the SAME transaction");
        setCharged(1);
        await go(5, "ok", "webhook sent · PayForge-Signature: t=…,v1=hmac(…)", 300);
        setFace(["happy", "₹499 captured. Exactly once."]);
      }

      if (scenario === "double") {
        setFace(["worried", "Two clicks. Uh oh."]);
        await go(0, "req", "request A  ₹499  Idempotency-Key: order-1002", 350);
        await go(0, "req", "request B  same key, 80 ms later", 350);
        await go(2, "ok", "A claims the key and carries on", 650);
        setRejected(1);
        await go(2, "warn", "B → 409 Conflict: this key is still in progress", 900);
        await go(4, "ok", "A: bank approved", 800);
        setCharged(1);
        await go(3, "ok", "A → 201 Created, answer stored with the key", 800);
        await go(0, "req", "request B retries with the same key");
        await go(2, "ok", "B → the stored answer is replayed. The bank is not called", 300);
        setFace(["smug", "Nice try. One charge."]);
      }

      if (scenario === "spam") {
        setFace(["surprised", "Easy, easy…"]);
        log("req", "30 requests in one burst (Starter plan: bucket of 20, refills 5 per second)");
        let left = BUCKET;
        let refused = 0;
        for (let i = 1; i <= 30; i++) {
          setStage({ at: 1, tone: left > 0 ? "ok" : "bad" });
          if (left > 0) {
            left--;
            setTokens(left);
            if (i <= 3 || left === 0) log("ok", `#${i} accepted · RateLimit-Remaining: ${left}`);
          } else {
            refused++;
            setRejected(refused);
            if (refused === 1) setFace(["shocked", "429! The bucket is empty."]);
            if (refused <= 3 || i === 30) log("bad", `#${i} → 429 Too Many Requests · Retry-After: 1`);
          }
          await wait(70);
        }
        log("info", "20 served, 10 turned away. One noisy client can't starve the rest.");
        setFace(["smug", "The database never noticed."]);
        await wait(1100);
        setTokens(5);
        log("ok", "1 second later: 5 tokens are back");
      }

      if (scenario === "timeout") {
        setFace(["thinking", "Now the bank stops answering."]);
        await go(0, "req", "POST /api/v1/payments  ₹499  Idempotency-Key: order-1003");
        await go(3, "ok", "saved as PROCESSING and committed BEFORE calling the bank");
        await go(4, "warn", "bank: …", 900);
        await go(4, "warn", "bank: ……", 900);
        await go(4, "bad", "timeout. Did the money move? Unknown.", 600);
        setFace(["worried", "Retry now and they may pay twice."]);
        await wait(1400);
        await go(3, "warn", "payment stays PROCESSING. No guessing, no blind retry", 1200);
        setFace(["thinking", "Ask. Don't guess."]);
        await go(4, "req", "reconciliation: “bank, what happened to this payment?”", 1100);
        await go(4, "ok", "bank: it was approved", 700);
        setCharged(1);
        await go(3, "ok", "PROCESSING → AUTHORIZED. Books match the bank", 300);
        setFace(["happy", "One charge. Nothing lost."]);
      }
    } catch (error) {
      if ((error as Error).message !== "replaced") throw error;
      return;
    }
    setRunning(null);
  }

  return (
    <section id="payforge" className="section">
      <div className="wrap">
        <p className="kicker">Project 01 · Payment gateway</p>
        <h2>PayForge: go on, try to break it.</h2>
        <p className="sub">
          A Razorpay-style API in Spring Boot. Press a button and watch what it does when things go wrong.
        </p>

        <div className="console">
          <div className="scenario-row">
            {SCENARIOS.map((s) => (
              <button key={s.id} className={`scenario ${running === s.id ? "active" : ""}`} onClick={() => run(s.id)}>
                <strong>{s.label}</strong>
                <span>{s.hint}</span>
              </button>
            ))}
          </div>

          <ol className="pipeline">
            {STAGES.map((name, i) => (
              <li key={name} className={stage.at === i ? `lit ${stage.tone}` : ""}>
                <i />
                <span>{name}</span>
              </li>
            ))}
          </ol>

          <div className="console-body">
            <div className="log" ref={logRef} aria-live="polite">
              {lines.length === 0 && <p className="info">Pick a scenario above.</p>}
              {lines.map((line) => (
                <p key={line.id} className={line.tone}>
                  {line.text}
                </p>
              ))}
            </div>
            <aside className="meters">
              <div className="reaction">
                <Avatar mood={face[0]} />
                <p key={face[1]}>{face[1]}</p>
              </div>
              <div className="meter">
                <span>Times money was taken</span>
                <b>{charged}</b>
              </div>
              <div className="meter">
                <span>Requests turned away</span>
                <b>{rejected}</b>
              </div>
              <div className="bucket" aria-label={`${tokens} of ${BUCKET} rate limit tokens left`}>
                {Array.from({ length: BUCKET }, (_, i) => (
                  <i key={i} className={i < tokens ? "full" : ""} />
                ))}
              </div>
            </aside>
          </div>
          <p className="fineprint">A simulation in your browser of how PayForge behaves. The real one is below.</p>
        </div>

        <div className="project-facts">
          <ul>
            <li>Authorize, capture, void and refund through a pretend bank, guarded by a state machine.</li>
            <li>Idempotency keys and row locks, so one order is never charged twice.</li>
            <li>Transactional outbox, HMAC-signed webhooks with retries, fraud checks, 3-D Secure, settlement.</li>
            <li>728 automated tests, with real Postgres, Redis and Kafka in containers.</li>
          </ul>
          <div className="live-note">
            <h3>What runs live</h3>
            <p>
              API, dashboard, Postgres and Redis. Kafka runs locally and in tests; the free host has none, so the live
              demo passes events inside the app. The bank is pretend: no real money.
            </p>
            <div className="chips">
              {["Java", "Spring Boot", "PostgreSQL", "Redis", "Kafka", "Testcontainers", "React"].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <a className="btn primary" href={PAYFORGE_URL} target="_blank" rel="noreferrer">
              Open the live PayForge ↗
            </a>
            <small>Free hosting sleeps when idle: the first load takes about a minute.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
