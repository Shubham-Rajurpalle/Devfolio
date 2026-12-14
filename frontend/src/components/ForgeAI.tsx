import { useEffect, useRef, useState, type ReactNode } from "react";
import { FORGEAI_URL } from "../data";

const SAMPLES: Record<string, string> = {
  "A todo API": `@RestController
@RequestMapping("/todos")
class TodoController {

    private final TodoService todos;

    TodoController(TodoService todos) {
        this.todos = todos;
    }

    @GetMapping
    Flux<Todo> all() {
        return todos.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Mono<Todo> add(@Valid @RequestBody NewTodo body) {
        return todos.add(body.title());
    }
}`,
  "A URL shortener": `@RestController
class LinkController {

    private final LinkService links;

    LinkController(LinkService links) {
        this.links = links;
    }

    @PostMapping("/links")
    Mono<Link> shorten(@Valid @RequestBody NewLink body) {
        return links.create(body.url());
    }

    @GetMapping("/{code}")
    Mono<ResponseEntity<Void>> follow(@PathVariable String code) {
        return links.resolve(code)
            .map(url -> ResponseEntity.status(302)
                .location(url).<Void>build())
            .defaultIfEmpty(ResponseEntity.notFound().build());
    }
}`,
};

const RESERVE = 4;
const PATTERN = /(@\w+|"[^"]*"|\b(?:class|private|final|return|this|public|new|void|String)\b|\b[A-Z]\w*\b)/g;

function highlight(code: string): ReactNode[] {
  return code.split(PATTERN).map((part, i) => {
    if (i % 2 === 0) return part;
    const kind = part.startsWith("@") ? "ann" : part.startsWith('"') ? "str" : /^[A-Z]/.test(part) ? "type" : "key";
    return (
      <span key={i} className={kind}>
        {part}
      </span>
    );
  });
}

type State = "idle" | "streaming" | "done" | "stopped";

export function ForgeAI() {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [length, setLength] = useState(0);
  const [state, setState] = useState<State>("idle");
  const [balance, setBalance] = useState(20);
  const [note, setNote] = useState("Pick an app to generate.");
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const paneRef = useRef<HTMLPreElement>(null);

  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => {
    paneRef.current?.scrollTo({ top: paneRef.current.scrollHeight });
  }, [length]);

  const code = prompt ? SAMPLES[prompt] : "";

  function start(name: string) {
    clearInterval(timer.current);
    const total = SAMPLES[name].length;
    const startBalance = balance < RESERVE ? 20 : balance;
    setPrompt(name);
    setLength(0);
    setState("streaming");
    setBalance(startBalance - RESERVE);
    setNote(`Reserved ${RESERVE} credits before calling the model. Streaming over SSE…`);

    let sent = 0;
    timer.current = setInterval(() => {
      sent = Math.min(total, sent + 4);
      setLength(sent);
      if (sent >= total) {
        clearInterval(timer.current);
        const cost = Math.min(RESERVE, Math.max(1, Math.ceil(total / 250)));
        setState("done");
        setBalance(startBalance - cost);
        setNote(`Done. Charged ${cost} for what was used and returned ${RESERVE - cost}.`);
      }
    }, 30);
  }

  function stop() {
    clearInterval(timer.current);
    setState("stopped");
    setBalance((b) => b + RESERVE);
    setNote(`Stopped. The model call is cancelled and all ${RESERVE} reserved credits come back.`);
  }

  return (
    <section id="forgeai" className="section alt">
      <div className="wrap">
        <p className="kicker">Project 02 · AI app builder</p>
        <h2>ForgeAI: code that arrives as it's written.</h2>
        <p className="sub">
          Describe an app and Spring Boot code streams back token by token. Press Stop halfway and watch the credits.
        </p>

        <div className="console">
          <div className="forge-bar">
            <div className="forge-prompts">
              {Object.keys(SAMPLES).map((name) => (
                <button key={name} className={`pill ${prompt === name ? "active" : ""}`} onClick={() => start(name)}>
                  ▶ {name}
                </button>
              ))}
              <button className="pill stop" onClick={stop} disabled={state !== "streaming"}>
                ■ Stop
              </button>
            </div>
            <div className="credits">
              Credits <b key={balance}>{balance}</b>
            </div>
          </div>
          <pre className="code" ref={paneRef}>
            {prompt ? highlight(code.slice(0, length)) : "// the generated code appears here"}
            {state === "streaming" && <span className="caret" />}
          </pre>
          <p className={`forge-note ${state}`}>{note}</p>
          <p className="fineprint">A simulation in your browser of the flow. The code above is a fixed sample.</p>
        </div>

        <div className="project-facts">
          <ul>
            <li>Reactive from end to end: WebFlux, R2DBC and Server-Sent Events.</li>
            <li>Matching templates are retrieved from pgvector and given to the model (RAG).</li>
            <li>Credits are reserved, then captured or refunded, in the same reactive chain as the stream.</li>
            <li>JWT login, rate limits, circuit breaker; generated code runs only in a locked-down Docker sandbox.</li>
          </ul>
          <div className="live-note">
            <h3>What runs live</h3>
            <p>
              Sign-in, streaming, credits, Postgres and Redis. To cost nothing, the live demo uses a built-in stand-in
              model. Running the generated app needs Docker, so that part is switched off online.
            </p>
            <div className="chips">
              {["Java", "WebFlux", "Spring AI", "R2DBC", "pgvector", "Redis", "Docker"].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <a className="btn primary" href={FORGEAI_URL} target="_blank" rel="noreferrer">
              Open the live ForgeAI ↗
            </a>
            <small>Free hosting sleeps when idle: the first load takes about a minute.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
