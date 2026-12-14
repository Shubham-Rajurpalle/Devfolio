import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { APPS, EARLIER_ROLE, EMAIL, GITHUB, LINKEDIN, PROJECTS, RESUME, SKILLS, TRAVELX } from "./data";
import { FailureLab } from "./components/FailureLab";
import { Buddy, HeroMe, react } from "./components/Me";
import { Palette, type Action } from "./components/Palette";
import { StateMachine } from "./components/StateMachine";
import { StreamDemo } from "./components/StreamDemo";
import { isMac, useReveal, useSpotlight } from "./hooks";

const ROTATE = ["never double-charge.", "answer in 70 ms.", "stream AI, live.", "survive timeouts."];
const IC = {
  bag: "M4 8h16v11H4zM9 8V5h6v3",
  pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  code: "m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
  down: "M12 4v11m0 0-4-4m4 4 4-4M5 20h14",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  gh: "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z",
  li: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z",
};

function Icon({ d, fill }: { d: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="ic">
      <path d={d} fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const RESUME_NAME = "Shubham_Rajurpalle_Resume.pdf";

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

function Rotator() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % ROTATE.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="rot" aria-hidden="true">
      <span key={i} className="rot-in grad">
        {ROTATE[i]}
      </span>
    </span>
  );
}

function SecHead({ k, title, sub }: { k: string; title: ReactNode; sub?: string }) {
  return (
    <header className="sec-head reveal">
      <span className="kick">{k}</span>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </header>
  );
}

function Tabs({ tabs, initial = 0 }: { tabs: [string, ReactNode][]; initial?: number }) {
  const [i, setI] = useState(initial);
  return (
    <div className="ptabs">
      <div className="ptab-bar" role="tablist">
        {tabs.map(([label], k) => (
          <button key={label} role="tab" aria-selected={k === i} onClick={() => setI(k)}>
            {label}
          </button>
        ))}
      </div>
      {tabs.map(([label, node], k) => (
        <div key={label} role="tabpanel" hidden={k !== i} className="ptab-body">
          {node}
        </div>
      ))}
    </div>
  );
}

function Decisions({ list }: { list: string[][] }) {
  return (
    <div className="decisions">
      {list.map(([title, text], k) => (
        <details key={title} open={k === 0}>
          <summary>
            <b>{String(k + 1).padStart(2, "0")}</b>
            <h5>{title}</h5>
            <i aria-hidden="true">+</i>
          </summary>
          <p>{text}</p>
        </details>
      ))}
    </div>
  );
}

type DemoId = "payforge" | "forgeai";
type Demo = { id: DemoId; tab: number; fire?: () => void };

function PayMini() {
  return (
    <div className="mini pf-mini" aria-hidden="true">
      <div className="pm-track">
        {["INITIATED", "AUTHORIZED", "CAPTURED", "SETTLED"].map((st, k) => (
          <span key={st} style={{ animationDelay: `${k * 0.7}s` }}>
            {st}
          </span>
        ))}
      </div>
      <div className="pm-log">
        <p style={{ animationDelay: "0.3s" }}>
          <b className="ok">201</b> POST /payments · key ord_1002
        </p>
        <p style={{ animationDelay: "1.2s" }}>
          <b className="warn">409</b> same key again · blocked
        </p>
        <p style={{ animationDelay: "2.1s" }}>
          <b className="ok">200</b> bank timeout → reconciled
        </p>
      </div>
      <div className="pm-badge">
        charged <b>1×</b>
      </div>
    </div>
  );
}

function CodeMini() {
  const lines = [
    ["k", "@RestController"],
    ["t", "class TodoController {"],
    ["", "  Flux<Todo> all() {"],
    ["s", "    return repo.findAll();"],
    ["", "  }"],
    ["t", "}"],
  ];
  return (
    <div className="mini fa-mini" aria-hidden="true">
      <div className="fm-bar">
        <i />
        <i />
        <i />
        <span>prompt: a todo REST API</span>
      </div>
      <pre>
        {lines.map(([c, t], k) => (
          <code key={k} className={c} style={{ animationDelay: `${k * 0.45}s`, ["--w" as string]: `${t.length}ch` }}>
            {t}
          </code>
        ))}
      </pre>
      <div className="fm-credits">
        credits <b>20 → 17</b> · 2 refunded
      </div>
    </div>
  );
}

function ProjectCard({ index, cta, onTry }: { index: number; cta: string; onTry: () => void }) {
  const p = PROJECTS[index];
  return (
    <article className={`pcard card spot ${p.id}`} id={p.id}>
      <div className="pcard-vis">{index === 0 ? <PayMini /> : <CodeMini />}</div>
      <div className="pcard-body">
        <span className="kick">{p.kind}</span>
        <h3>{p.name}</h3>
        <p className="pcard-sum">{p.summary}</p>
        <ul className="proof">
          {p.proof.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="stackline">{p.stack.slice(0, 5).join(" · ")}</p>
        <div className="pcard-cta">
          <button className="btn primary" onClick={onTry}>
            ▶ {cta}
          </button>
          <a className="textlink" href={p.url} target="_blank" rel="noreferrer" title={p.liveNote}>
            Live site ↗
          </a>
        </div>
      </div>
    </article>
  );
}

function DemoModal({ demo, onClose }: { demo: Demo; onClose: () => void }) {
  const p = PROJECTS.find((x) => x.id === demo.id)!;
  const tabs: [string, ReactNode][] =
    demo.id === "payforge"
      ? [
          ["Break it", <FailureLab />],
          ["State machine", <StateMachine />],
          ["Design decisions", <Decisions list={p.decisions} />],
        ]
      : [
          ["Run it", <StreamDemo />],
          ["Design decisions", <Decisions list={p.decisions} />],
        ];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("lock");
    const t = demo.fire ? window.setTimeout(demo.fire, 450) : 0;
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
      window.clearTimeout(t);
    };
  }, [demo, onClose]);
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${p.id}`} role="dialog" aria-modal="true" aria-label={`${p.name} demo`}>
        <header className="modal-head">
          <div>
            <span className="kick">{p.kind}</span>
            <h3>{p.name}</h3>
          </div>
          <button className="modal-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        <Tabs tabs={tabs} initial={demo.tab} />
        <p className="fine">
          ⓘ {p.liveNote}{" "}
          <a href={p.url} target="_blank" rel="noreferrer">
            Open the live site ↗
          </a>
        </p>
      </div>
    </div>
  );
}

export default function App() {
  useReveal();
  useSpotlight();
  const [scrolled, setScrolled] = useState(false);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [demo, setDemo] = useState<Demo | null>(null);
  const closeDemo = useCallback(() => setDemo(null), []);
  const bar = useRef<HTMLDivElement>(null);
  const keyHint = isMac() ? "⌘K" : "Ctrl K";

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      notify(`Copied ${EMAIL}`);
      react("happy", "Copied! Talk soon 🙌");
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }, [notify]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((o) => !o);
      } else if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const actions = useMemo<Action[]>(() => {
    const scenario = (id: string, label: string): Action => ({
      id: `pf-${id}`,
      group: "Break PayForge",
      label,
      hint: "demo",
      run: () => setDemo({ id: "payforge", tab: 0, fire: () => window.dispatchEvent(new CustomEvent("payforge:run", { detail: id })) }),
    });
    return [
      { id: "go-work", group: "Go to", label: "Work at TravelX", run: () => go("work") },
      { id: "go-payforge", group: "Go to", label: "PayForge · payment gateway", run: () => go("payforge") },
      { id: "go-forgeai", group: "Go to", label: "ForgeAI · AI app builder", run: () => go("forgeai") },
      { id: "go-contact", group: "Go to", label: "Contact", run: () => go("contact") },
      scenario("duplicate", "Send a duplicate payment"),
      scenario("burst", "Flood it with 30 requests"),
      scenario("timeout", "Make the bank time out"),
      {
        id: "pf-states",
        group: "Explore",
        label: "PayForge state machine (16 states)",
        run: () => setDemo({ id: "payforge", tab: 1 }),
      },
      {
        id: "fa-run",
        group: "Run ForgeAI",
        label: "Stream a generation, then pull the plug",
        hint: "demo",
        run: () => setDemo({ id: "forgeai", tab: 0, fire: () => window.dispatchEvent(new Event("forgeai:run")) }),
      },
      { id: "copy", group: "Contact", label: "Copy my email address", run: copyEmail },
      {
        id: "resume",
        group: "Open",
        label: "Download résumé (PDF)",
        run: () => {
          const a = document.createElement("a");
          a.href = RESUME;
          a.download = RESUME_NAME;
          a.click();
        },
      },
      { id: "gh", group: "Open", label: "GitHub", hint: "↗", run: () => window.open(GITHUB, "_blank", "noopener") },
      { id: "li", group: "Open", label: "LinkedIn", hint: "↗", run: () => window.open(LINKEDIN, "_blank", "noopener") },
      ...PROJECTS.map((p) => ({
        id: `live-${p.id}`,
        group: "Open",
        label: `${p.name} live demo`,
        hint: "↗",
        run: () => window.open(p.url, "_blank", "noopener"),
      })),
    ];
  }, [copyEmail]);

  return (
    <>
      <div className="progress" ref={bar} aria-hidden="true" />
      <div className="bg" aria-hidden="true">
        <div className="bg-grid" />
        <div className="orb o1" />
        <div className="orb o2" />
        <div className="orb o3" />
      </div>

      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <a href="#top" className="brand">
          <span className="mark">SR</span>
          <span className="brand-name">Shubham Rajurpalle</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="nav-right">
          <button className="kbd-btn" onClick={() => setPalette(true)} aria-label="Open command menu">
            <span>Explore</span>
            <kbd>{keyHint}</kbd>
          </button>
          <a className="btn primary sm" href={RESUME} download={RESUME_NAME}>
            Résumé
          </a>
        </div>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="hello">
                <span className="wave">👋</span> Hi, I'm
              </p>
              <h1 className="name">
                Shubham
                <br />
                <span className="grad">Rajurpalle</span>
              </h1>
              <p className="tagline">
                <span className="sr-only">Backend engineer. I build systems that never double-charge.</span>
                <span aria-hidden="true">Backend engineer. I build systems that </span>
                <Rotator />
              </p>
              <ul className="idrow">
                <li>
                  <Icon d={IC.bag} /> Backend Engineer @ TravelX
                </li>
                <li>
                  <Icon d={IC.pin} /> Pune, India
                </li>
                <li>
                  <Icon d={IC.code} /> Java · Spring Boot
                </li>
              </ul>
              <div className="cta">
                <a className="btn primary lg" href={RESUME} download={RESUME_NAME}>
                  <Icon d={IC.down} /> Download résumé
                </a>
                <a className="btn ghost lg" href="#projects">
                  See my work <span className="arr">→</span>
                </a>
              </div>
              <div className="socials">
                <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <Icon d={IC.gh} fill />
                </a>
                <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <Icon d={IC.li} fill />
                </a>
                <button onClick={copyEmail} aria-label="Copy email">
                  <Icon d={IC.mail} />
                </button>
                <span className="hint">
                  press <kbd>{keyHint}</kbd> to explore
                </span>
              </div>
            </div>
            <div className="hero-vis">
              <HeroMe />
            </div>
          </div>
          <a className="scroll-cue" href="#work" aria-label="Scroll down">
            <span />
          </a>
        </section>

        <section id="work" className="sec">
          <div className="wrap">
            <SecHead k="01 / Work" title="Where I ship today." />
            <article className="job card spot reveal">
              <header className="job-head">
                <span className="job-logo">TX</span>
                <div>
                  <h3>
                    {TRAVELX.role} <span>@ {TRAVELX.company}</span>
                  </h3>
                  <p className="mono">
                    {TRAVELX.period} · {TRAVELX.note}
                  </p>
                </div>
                <span className="badge">
                  <i className="led" /> Current
                </span>
              </header>
              <ul className="job-pts">
                {TRAVELX.points.map(([lead, text]) => (
                  <li key={lead}>
                    <h5>{lead.replace(/\.$/, "")}</h5>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
              <div className="chips">
                {TRAVELX.stack.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </article>
            <p className="job-prev reveal">
              <span className="mono">{EARLIER_ROLE.period}</span>
              <b>{EARLIER_ROLE.role}</b> · {EARLIER_ROLE.company}. {EARLIER_ROLE.text}
            </p>
          </div>
        </section>

        <section id="projects" className="sec">
          <div className="wrap">
            <SecHead
              k="02 / Projects"
              title={
                <>
                  Built end to end. <span className="grad">Go ahead, break them.</span>
                </>
              }
            />
            <div className="pcards reveal">
              <ProjectCard index={0} cta="Try to break it" onTry={() => setDemo({ id: "payforge", tab: 0 })} />
              <ProjectCard index={1} cta="Run it here" onTry={() => setDemo({ id: "forgeai", tab: 0 })} />
            </div>
          </div>
        </section>

        <section id="earlier" className="sec">
          <div className="wrap">
            <SecHead k="03 / Before backend" title="Android apps and hackathon wins." />
            <div className="apps reveal">
              {APPS.map((a) => (
                <article key={a.name} className="app card spot">
                  <img src={a.image} alt="" width={64} height={64} loading="lazy" />
                  <h3>{a.name}</h3>
                  <p>{a.line}</p>
                  <span className="mono app-note">{a.note}</span>
                  <div className="app-links">
                    <a href={a.demo} target="_blank" rel="noreferrer">
                      Run in browser ↗
                    </a>
                    <a href={a.code} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="sec">
          <div className="wrap two">
            <div>
              <SecHead k="04 / Toolbox" title="What I work with." />
              <div className="skills reveal">
                {SKILLS.map(([group, items]) => (
                  <div key={group} className="sk">
                    <span className="mono">{group}</span>
                    <div className="chips">
                      {items.split(", ").map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <SecHead k="05 / Education" title="Where I learned." />
              <div className="edu card spot reveal">
                <h3>B.Tech, Computer Science and Engineering</h3>
                <p className="mono">SGGSIE&amp;T, Nanded · 2022 – 2026</p>
                <div className="cgpa">
                  <b>8.64</b>
                  <span>/ 10 CGPA</span>
                </div>
                <ul>
                  <li>
                    <b>400+</b> data structures and algorithms problems on GeeksforGeeks and LeetCode.
                  </li>
                  <li>
                    Founded the <b>Story Network</b> YouTube channel: <b>250K+</b> subscribers.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap reveal">
            <span className="kick">07 / Contact</span>
            <h2>
              Building something that has to <span className="grad">stay correct under load?</span>
            </h2>
            <p>Let's talk backend, payments, search or AI systems. Email is the fastest way to reach me.</p>
            <div className="cta center">
              <button className="btn primary lg" onClick={copyEmail}>
                Copy email address
              </button>
              <a className="btn ghost lg" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
            </div>
            <div className="hero-meta center">
              <a href={GITHUB} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
              <a href={RESUME} download={RESUME_NAME}>
                Résumé (PDF)
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <span>© 2026 Shubham Rajurpalle</span>
        <span>
          Designed and built from scratch · React + TypeScript · press <kbd>{keyHint}</kbd>
        </span>
      </footer>

      <Buddy />
      {demo && <DemoModal demo={demo} onClose={closeDemo} />}
      <Palette actions={actions} open={palette} onClose={() => setPalette(false)} />
      <div className={`toast ${toast ? "show" : ""}`} role="status">
        {toast}
      </div>
    </>
  );
}
