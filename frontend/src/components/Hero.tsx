import { useEffect, useState } from "react";
import { Avatar, type Mood } from "./Avatar";
import { NetworkCanvas } from "./NetworkCanvas";
import { RESUME } from "../data";

const POKES: [Mood, string][] = [
  ["smug", "Yes, it compiles."],
  ["tired", "Fourth coffee. The tests are green."],
  ["shocked", "Who pushed to main on a Friday?!"],
  ["thinking", "Is it idempotent though?"],
  ["laughing", "“It works on my machine.” Ship the machine."],
  ["worried", "A timeout is not a “no”."],
  ["surprised", "You're still clicking me?"],
  ["low", "Cache invalidation. Again."],
  ["happy", "Okay, now go break the payment system."],
];

export function Hero() {
  const [poke, setPoke] = useState(-1);

  // The face settles back after a poke.
  useEffect(() => {
    if (poke < 0) return;
    const timer = setTimeout(() => setPoke(-1), 3200);
    return () => clearTimeout(timer);
  }, [poke]);

  const [next, setNext] = useState(0);
  const onPoke = () => {
    setPoke(next % POKES.length);
    setNext(next + 1);
  };

  const [mood, line]: [Mood, string] = poke < 0 ? ["happy", "Hi! Poke me."] : POKES[poke];

  return (
    <header className="hero" id="top">
      <NetworkCanvas />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="dot" /> Backend Engineer at TravelX · Pune
          </p>
          <h1>
            Shubham Rajurpalle builds the parts that <em>must not fail.</em>
          </h1>
          <p className="lead">
            Java and Spring Boot: payments, search, crawlers and streaming AI. Don't take my word for it. Try to break my
            payment system.
          </p>
          <div className="actions">
            <a className="btn primary" href="#payforge">
              Break my payment system ↓
            </a>
            <a className="btn" href={RESUME} download="Shubham_Rajurpalle_Resume.pdf">
              Resume (PDF)
            </a>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>Airport search</dt>
              <dd>
                250 → 70–80<small> ms</small>
              </dd>
            </div>
            <div>
              <dt>Live projects</dt>
              <dd>2</dd>
            </div>
            <div>
              <dt>DSA problems</dt>
              <dd>400+</dd>
            </div>
          </dl>
        </div>

        <button className="hero-avatar" onClick={onPoke} aria-label="Poke the cartoon">
          <span className="bubble" key={line}>
            {line}
          </span>
          <Avatar mood={mood} />
          <span className="orbit o1">POST /payments</span>
          <span className="orbit o2">SKIP LOCKED</span>
          <span className="orbit o3">Flux&lt;Token&gt;</span>
        </button>
      </div>
    </header>
  );
}
