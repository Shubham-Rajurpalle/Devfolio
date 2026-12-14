import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "../hooks";

export const MOODS = ["deadpan", "tired", "low", "worried", "thinking", "happy", "surprised", "laughing", "shocked", "smug"] as const;
export type Mood = (typeof MOODS)[number];

/** Any part of the page can change my face: the hero and the corner buddy both listen. */
export function react(mood: Mood, say?: string) {
  window.dispatchEvent(new CustomEvent("me:mood", { detail: { mood, say } }));
}

function Faces({ mood, className = "" }: { mood: Mood; className?: string }) {
  return (
    <div className={`faces ${className}`} role="img" aria-label={`Cartoon of Shubham, looking ${mood}`}>
      {MOODS.map((m) => (
        <img key={m} src={`/me/${m}.webp`} alt="" className={m === mood ? "on" : ""} draggable={false} />
      ))}
    </div>
  );
}

const IDLE: [Mood, string][] = [
  ["happy", "Hi, I'm Shubham 👋"],
  ["smug", "I build backends that don't break."],
  ["thinking", "Click me. I have 10 moods."],
  ["laughing", "Go on, try to double-charge me."],
  ["tired", "Powered by coffee and Spring Boot."],
];
const CLICKS: [Mood, string][] = [
  ["surprised", "Oh! Hello there."],
  ["laughing", "Okay, okay, that tickles."],
  ["smug", "728 tests. Zero nerves."],
  ["worried", "Is that a production bug?!"],
  ["shocked", "You clicked again?!"],
  ["deadpan", "Still here. Still shipping."],
  ["thinking", "Hmm… Kafka or outbox?"],
  ["happy", "Scroll down, the fun is below."],
];

export function HeroMe() {
  const stage = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<Mood>("happy");
  const [say, setSay] = useState(IDLE[0][1]);
  const [pop, setPop] = useState(0);
  const lastTouch = useRef(0);
  const clicks = useRef(0);

  // idle loop: cycles faces until someone interacts
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      if (Date.now() - lastTouch.current < 6000) return;
      i = (i + 1) % IDLE.length;
      setMood(IDLE[i][0]);
      setSay(IDLE[i][1]);
    }, 3600);
    return () => clearInterval(t);
  }, []);

  // 3D tilt that follows the pointer anywhere on the page, eased every frame
  useEffect(() => {
    if (reducedMotion() || window.matchMedia("(hover: none)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      if (stage.current) stage.current.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 11}deg)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    loop();
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const poke = () => {
    lastTouch.current = Date.now();
    const [m, s] = CLICKS[clicks.current++ % CLICKS.length];
    setMood(m);
    setSay(s);
    setPop((p) => p + 1);
  };

  return (
    <div className="me-scene">
      <div className="me-stage" ref={stage}>
        <div className="me-halo" />
        <div className="me-ring" />
        <div className="me-ring r2" />
        <button className="me-btn" onClick={poke} aria-label="Change Shubham's expression">
          <Faces mood={mood} className={`big p${pop % 2}`} />
        </button>
        <div className="me-bubble" key={say}>
          {say}
        </div>
        <span className="me-chip c1">
          <b>🏆</b> 2× hackathon podium
        </span>
        <span className="me-chip c2">
          <b>⚡</b> 3× faster search
        </span>
        <span className="me-chip c3">
          <b>✓</b> 728 tests green
        </span>
        <span className="me-chip c4">
          <i className="led" /> 2 systems live
        </span>
      </div>
    </div>
  );
}

/** A small me in the corner that reacts to whatever the visitor does on the page. */
export function Buddy() {
  const [show, setShow] = useState(false);
  const [mood, setMood] = useState<Mood>("happy");
  const [say, setSay] = useState<string | null>(null);
  const timer = useRef(0);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onMood = (e: Event) => {
      const d = (e as CustomEvent<{ mood: Mood; say?: string }>).detail;
      setMood(d.mood);
      if (d.say) {
        setSay(d.say);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setSay(null), 3200);
      }
    };
    window.addEventListener("me:mood", onMood);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("me:mood", onMood);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className={`buddy ${show ? "show" : ""}`} aria-hidden="true">
      {say && (
        <div className="buddy-say" key={say}>
          {say}
        </div>
      )}
      <button className="buddy-face" tabIndex={-1} onClick={() => react("laughing", "Hey! Back to the demos 😄")}>
        <Faces mood={mood} />
      </button>
    </div>
  );
}
