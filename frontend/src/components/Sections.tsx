import { useState, type PointerEvent } from "react";
import { APPS, EMAIL, GITHUB, JOURNEY, LINKEDIN, RESUME, SKILLS } from "../data";
import { useInView } from "../hooks";
import { Avatar } from "./Avatar";

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
}
const untilt = (e: PointerEvent<HTMLElement>) => (e.currentTarget.style.transform = "");

export function Apps() {
  return (
    <section id="apps" className="section alt">
      <div className="wrap">
        <p className="kicker">Before the backend</p>
        <h2>I started on Android.</h2>
        <div className="apps">
          {APPS.map((app) => (
            <article key={app.name} className="app" onPointerMove={tilt} onPointerLeave={untilt}>
              <img src={app.image} alt={`${app.name} artwork`} loading="lazy" width={560} height={560} />
              <div>
                <h3>{app.name}</h3>
                <p>{app.line}</p>
                <small>{app.note}</small>
                <div className="chips">
                  {app.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <div className="links">
                  <a href={app.code} target="_blank" rel="noreferrer">
                    Code ↗
                  </a>
                  <a href={app.demo} target="_blank" rel="noreferrer">
                    Try in browser ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stop({ item }: { item: (typeof JOURNEY)[number] }) {
  const [ref, inView] = useInView<HTMLLIElement>();
  return (
    <li ref={ref} className={inView ? "in" : ""}>
      <time>{item.when}</time>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </li>
  );
}

export function Journey() {
  return (
    <section id="journey" className="section">
      <div className="wrap journey-grid">
        <div>
          <p className="kicker">The road so far</p>
          <h2>Journey.</h2>
          <ul className="timeline">
            {JOURNEY.map((item) => (
              <Stop key={item.title} item={item} />
            ))}
          </ul>
        </div>
        <div>
          <p className="kicker">Toolbox</p>
          <h2>Skills.</h2>
          <div className="skills">
            {SKILLS.map(([group, items]) => (
              <div key={group}>
                <h3>{group}</h3>
                <div className="chips">
                  {items.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="side-note">
            Outside code: I founded <b>Story Network</b>, a YouTube channel with <b>250K+ subscribers</b>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [over, setOver] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  return (
    <section id="contact" className="section contact">
      <div className="wrap">
        <Avatar mood={copied ? "laughing" : over ? "surprised" : "smug"} className="contact-avatar" />
        <h2>Let's build something that stays up.</h2>
        <p className="sub">Backend roles, interesting problems, or just to tell me how you broke the demo.</p>
        <div className="actions" onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)}>
          <a className="btn primary" href={`mailto:${EMAIL}`}>
            Email me
          </a>
          <button className="btn" onClick={copy}>
            {copied ? "Copied ✓" : "Copy email"}
          </button>
          <a className="btn" href={LINKEDIN} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a className="btn" href={GITHUB} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a className="btn" href={RESUME} download="Shubham_Rajurpalle_Resume.pdf">
            Resume
          </a>
        </div>
        <footer>
          Built with React and no server behind it, so nothing here can be down but the internet. Press <kbd>/</kbd> for a
          surprise.
        </footer>
      </div>
    </section>
  );
}
