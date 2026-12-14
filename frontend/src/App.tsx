import { useEffect, useState } from "react";
import {
  APPS, EARLIER_ROLE, EMAIL, GITHUB, HIGHLIGHTS, LINKEDIN, PROJECTS, RESUME, SKILLS, TRAVELX,
} from "./data";
import { FailureLab } from "./components/FailureLab";
import { Lifecycle } from "./components/Lifecycle";
import { useReveal } from "./hooks";

const NAV = [
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <nav className={scrolled ? "scrolled" : ""}>
      <div className="wrap nav-row">
        <a href="#top" className="brand">
          <span className="mark">SR</span>
          Shubham Rajurpalle
        </a>
        <ul>
          {NAV.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
        <a className="btn btn-sm" href={RESUME} download="Shubham_Rajurpalle_Resume.pdf">
          Resume
        </a>
      </div>
    </nav>
  );
}

function SectionHead({ n, title, intro }: { n: string; title: string; intro?: string }) {
  return (
    <header className="section-head reveal">
      <span className="label">{n}</span>
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </header>
  );
}

function Hero() {
  return (
    <header className="hero wrap" id="top">
      <div className="hero-main">
        <p className="label">
          <span className="status" /> Backend Engineer at TravelX · Pune, India
        </p>
        <h1>
          Backend engineer building reliable services in <span>Java and Spring Boot.</span>
        </h1>
        <p className="lead">
          I'm Shubham. At TravelX I own the product data crawlers and work on search, APIs and delivery. Outside work I
          designed and shipped two backend systems: a payment gateway and an AI app builder.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#projects">
            View projects
          </a>
          <a className="btn" href={RESUME} download="Shubham_Rajurpalle_Resume.pdf">
            Download resume
          </a>
          <span className="links">
            <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
            <a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={`mailto:${EMAIL}`}>Email</a>
          </span>
        </div>
      </div>
      <dl className="highlights">
        {HIGHLIGHTS.map((h) => (
          <div key={h.label}>
            <dd>{h.value}</dd>
            <dt>{h.label}</dt>
          </div>
        ))}
      </dl>
    </header>
  );
}

function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionHead n="01" title="Experience" />
        <article className="job reveal">
          <div className="job-side">
            <span className="period">{TRAVELX.period}</span>
            <span className="sub">{TRAVELX.note}</span>
          </div>
          <div className="job-main">
            <h3>
              {TRAVELX.role} <span>· {TRAVELX.company}</span>
            </h3>
            <ul className="points">
              {TRAVELX.points.map(([lead, text]) => (
                <li key={lead}>
                  <strong>{lead}</strong> {text}
                </li>
              ))}
            </ul>
            <ul className="tags">
              {TRAVELX.stack.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </article>
        <article className="job reveal">
          <div className="job-side">
            <span className="period">{EARLIER_ROLE.period}</span>
          </div>
          <div className="job-main">
            <h3>
              {EARLIER_ROLE.role} <span>· {EARLIER_ROLE.company}</span>
            </h3>
            <p className="muted">{EARLIER_ROLE.text}</p>
          </div>
        </article>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="section alt">
      <div className="wrap">
        <SectionHead
          n="02"
          title="Selected projects"
          intro="Two systems I designed, built and deployed end to end, each with design notes, tests and a live demo."
        />
        {PROJECTS.map((p, i) => (
          <article className="case reveal" id={p.id} key={p.id}>
            <div className="case-top">
              <div>
                <span className="label">
                  {String(i + 1).padStart(2, "0")} · {p.kind}
                </span>
                <h3>{p.name}</h3>
                <p className="case-summary">{p.summary}</p>
              </div>
              <dl className="facts">
                {p.facts.map(([v, l]) => (
                  <div key={l}>
                    <dd>{v}</dd>
                    <dt>{l}</dt>
                  </div>
                ))}
              </dl>
            </div>

            {p.id === "payforge" ? <FailureLab /> : <Lifecycle />}

            <div className="case-grid">
              <div>
                <h4>Key engineering decisions</h4>
                <ol className="decisions">
                  {p.decisions.map(([title, text]) => (
                    <li key={title}>
                      <h5>{title}</h5>
                      <p>{text}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <aside className="case-aside">
                <h4>Stack</h4>
                <ul className="tags">
                  {p.stack.map((t) => <li key={t}>{t}</li>)}
                </ul>
                <h4>Live demo</h4>
                <p className="muted small">{p.liveNote}</p>
                <a className="btn btn-primary" href={p.url} target="_blank" rel="noreferrer">
                  Open {p.name} ↗
                </a>
                <p className="muted small">Source code available on request.</p>
              </aside>
            </div>
          </article>
        ))}

        <div className="earlier reveal">
          <h4>Earlier work · Android</h4>
          <ul>
            {APPS.map((a) => (
              <li key={a.name}>
                <img src={a.image} alt="" width={56} height={56} loading="lazy" />
                <div>
                  <h5>{a.name}</h5>
                  <p>{a.line}</p>
                  <span>{a.note}</span>
                </div>
                <div className="earlier-links">
                  <a href={a.code} target="_blank" rel="noreferrer">Code ↗</a>
                  <a href={a.demo} target="_blank" rel="noreferrer">Run in browser ↗</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" className="section">
      <div className="wrap two-col">
        <div>
          <SectionHead n="03" title="Skills" />
          <dl className="skills reveal">
            {SKILLS.map(([group, items]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <SectionHead n="04" title="Education" />
          <div className="edu reveal">
            <h3>B.Tech, Computer Science and Engineering</h3>
            <p className="muted">SGGSIE&amp;T, Nanded · 2022 – 2026 · CGPA 8.64 / 10</p>
            <h4>Achievements</h4>
            <ul className="points">
              <li>1st Runner-Up at HackFusion (100+ teams) and Hackspectra (50+ teams) as team lead.</li>
              <li>400+ data structures and algorithms problems solved on GeeksforGeeks and LeetCode.</li>
              <li>Founded the Story Network YouTube channel, 250K+ subscribers.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };
  return (
    <section id="contact" className="section alt">
      <div className="wrap contact reveal">
        <span className="label">05</span>
        <h2>Let's talk.</h2>
        <p>I'm open to backend engineering roles. The fastest way to reach me is email.</p>
        <div className="contact-row">
          <a className="btn btn-primary" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <button className="btn" onClick={copy}>{copied ? "Copied" : "Copy email"}</button>
          <a className="btn" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  useReveal();
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <footer className="wrap footer">
        <span>© 2026 Shubham Rajurpalle</span>
        <span>Built with React and TypeScript</span>
      </footer>
    </>
  );
}
