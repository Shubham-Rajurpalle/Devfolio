import { useEffect, useState } from "react";
import { Hero } from "./components/Hero";
import { PayForge } from "./components/PayForge";
import { ForgeAI } from "./components/ForgeAI";
import { Work } from "./components/Work";
import { Apps, Contact, Journey } from "./components/Sections";
import { Terminal } from "./components/Terminal";
import { RESUME } from "./data";

const LINKS = [
  ["payforge", "PayForge"],
  ["forgeai", "ForgeAI"],
  ["work", "Work"],
  ["journey", "Journey"],
  ["contact", "Contact"],
];

function Nav() {
  const [progress, setProgress] = useState(0);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
      setSolid(window.scrollY > 30);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={solid ? "solid" : ""}>
      <div className="wrap">
        <a href="#top" className="logo">
          shubham<b>.dev</b>
        </a>
        <ul>
          {LINKS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
        <a className="btn small" href={RESUME} download="Shubham_Rajurpalle_Resume.pdf">
          Resume
        </a>
      </div>
      <i className="progress" style={{ transform: `scaleX(${progress})` }} />
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <Hero />
      <main>
        <PayForge />
        <ForgeAI />
        <Work />
        <Apps />
        <Journey />
        <Contact />
      </main>
      <Terminal />
    </>
  );
}
