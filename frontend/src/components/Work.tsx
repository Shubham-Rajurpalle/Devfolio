import { useEffect, useState } from "react";
import { useInView } from "../hooks";

const AIRPORTS: [string, string][] = [
  ["Hyderabad", "HYD"], ["Bengaluru", "BLR"], ["Bangalore", "BLR"], ["Mumbai", "BOM"], ["Delhi", "DEL"], ["Pune", "PNQ"],
  ["Chennai", "MAA"], ["Kolkata", "CCU"], ["Ahmedabad", "AMD"], ["Jaipur", "JAI"], ["Nagpur", "NAG"],
  ["Nanded", "NDC"], ["Goa", "GOI"], ["Kochi", "COK"], ["Lucknow", "LKO"], ["Dubai", "DXB"],
  ["Singapore", "SIN"], ["London Heathrow", "LHR"], ["Frankfurt", "FRA"], ["Amsterdam", "AMS"], ["Bangkok", "BKK"],
];

/** Edits needed to turn `a` into `b`; two swapped letters count as one. This is what makes a typo still match. */
function distance(a: string, b: string): number {
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        next[j] = Math.min(next[j], before[j - 2] + 1);
      }
    }
    before = row;
    row = next;
  }
  return row[b.length];
}

function search(query: string) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return AIRPORTS.map(([city, code]) => {
    const name = city.toLowerCase();
    const score =
      code.toLowerCase() === q || name.startsWith(q)
        ? 0
        : Math.min(distance(q, name), distance(q, name.slice(0, q.length)) + 0.5);
    return { city, code, score };
  })
    .filter((hit) => hit.score <= Math.max(1.5, q.length / 3))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
}

function SearchToy() {
  const [query, setQuery] = useState("hydrabad");
  const hits = search(query);
  return (
    <div className="toy">
      <label htmlFor="airport">Type an airport, badly</label>
      <input
        id="airport"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        spellCheck={false}
        autoComplete="off"
        placeholder="mumbay, delih, chenai…"
      />
      <ul>
        {hits.map((hit) => (
          <li key={hit.city}>
            <span>{hit.city}</span>
            <b>{hit.code}</b>
          </li>
        ))}
        {hits.length === 0 && <li className="none">Keep typing…</li>}
      </ul>
    </div>
  );
}

const CELLS = 60;

/** Crawl progress that survives losing its machine: it resumes, and never fetches a page twice. */
function Crawler() {
  const [ref, inView] = useInView<HTMLDivElement>(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % (CELLS + 24)), 120);
    return () => clearInterval(timer);
  }, [inView]);

  const LOST_AT = 26;
  const paused = step >= LOST_AT && step < LOST_AT + 14;
  const done = Math.min(CELLS, step < LOST_AT ? step : paused ? LOST_AT : step - 14);
  return (
    <div className="crawler" ref={ref}>
      <div className="cells">
        {Array.from({ length: CELLS }, (_, i) => (
          <i key={i} className={i < done ? "got" : i === done && !paused ? "now" : ""} />
        ))}
      </div>
      <p className={paused ? "lost" : ""}>
        {paused
          ? "⚠ Spot VM taken away. Starting another…"
          : done === CELLS
            ? "✓ All pages fetched, each one once"
            : step > LOST_AT
              ? "Resumed where it stopped. Seen pages are skipped"
              : "Crawling product pages…"}
      </p>
    </div>
  );
}

export function Work() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <section id="work" className="section">
      <div className="wrap">
        <p className="kicker">At TravelX · January 2026 to now</p>
        <h2>What I do at work.</h2>
        <div className="work-grid">
          <article className="card wide" ref={ref}>
            <h3>Airport search, over 33K+ entries</h3>
            <p>Cut search time and added a fuzzy suggester, so misspelled names still match.</p>
            <div className={`bars ${inView ? "go" : ""}`}>
              <div>
                <span>Before</span>
                <i style={{ ["--w" as string]: "100%" }} />
                <b>~250 ms</b>
              </div>
              <div className="after">
                <span>After</span>
                <i style={{ ["--w" as string]: "30%" }} />
                <b>70–80 ms</b>
              </div>
            </div>
            <SearchToy />
            <small>A toy in your browser. The real one runs on Apache Solr.</small>
          </article>

          <article className="card">
            <h3>Product crawlers (I own them)</h3>
            <p>Large e-commerce catalogues with Playwright and Puppeteer on Google Cloud, de-duplicated in Redis.</p>
            <Crawler />
          </article>

          <article className="card">
            <h3>Reload without restart</h3>
            <p>Data loads at startup from an encrypted local cache, and an API refreshes it while the service runs.</p>
          </article>
          <article className="card">
            <h3>Alerts that reach the right people</h3>
            <p>Booking problems go straight to the matching partner support channel.</p>
          </article>
          <article className="card">
            <h3>Ship it safely</h3>
            <p>Liquibase migrations, Redis caching and Jenkins CI/CD for 2 services across 4 environments.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
