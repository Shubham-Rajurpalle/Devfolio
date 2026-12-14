import { useEffect, useRef, useState, type FormEvent } from "react";
import { EMAIL, FORGEAI_URL, GITHUB, PAYFORGE_URL, RESUME } from "../data";
import { Avatar, type Mood } from "./Avatar";

const HELP = "help · whoami · projects · resume · contact · coffee · sudo hire shubham · clear · exit";

function answer(command: string): { text: string; mood: Mood } {
  switch (command) {
    case "help":
      return { text: HELP, mood: "thinking" };
    case "whoami":
      return { text: "Shubham. Backend engineer at TravelX. Java, Spring Boot, and too much coffee.", mood: "smug" };
    case "projects":
      return { text: `PayForge  ${PAYFORGE_URL}\nForgeAI   ${FORGEAI_URL}\nGitHub    ${GITHUB}`, mood: "happy" };
    case "resume":
      return { text: "Downloading the resume…", mood: "happy" };
    case "contact":
      return { text: EMAIL, mood: "happy" };
    case "coffee":
      return { text: "☕ 418 I'm a teapot. (Refill accepted anyway.)", mood: "tired" };
    case "sudo hire shubham":
      return { text: `Permission granted. Offer letter draft → ${EMAIL} 🎉`, mood: "laughing" };
    case "rm -rf /":
      return { text: "Nice. Nothing here runs on a server.", mood: "shocked" };
    default:
      return { text: `command not found: ${command}. Try "help".`, mood: "deadpan" };
  }
}

export function Terminal() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([`Type a command. ${HELP}`]);
  const [mood, setMood] = useState<Mood>("deadpan");
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [history, open]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const command = input.trim().toLowerCase();
    setInput("");
    if (!command) return;
    if (command === "exit") return setOpen(false);
    if (command === "clear") return setHistory([]);
    const reply = answer(command);
    if (command === "resume") {
      const link = document.createElement("a");
      link.href = RESUME;
      link.download = "Shubham_Rajurpalle_Resume.pdf";
      link.click();
    }
    setMood(reply.mood);
    setHistory((h) => [...h, `$ ${command}`, reply.text]);
  }

  return (
    <>
      <button className="term-fab" onClick={() => setOpen(true)} aria-label="Open the terminal">
        &gt;_
      </button>
      {open && (
        <div className="term-back" onClick={() => setOpen(false)}>
          <div className="term" role="dialog" aria-label="Terminal" onClick={(e) => e.stopPropagation()}>
            <div className="term-head">
              <span>shubham@portfolio</span>
              <button onClick={() => setOpen(false)} aria-label="Close">
                ✕
              </button>
            </div>
            <div className="term-body" ref={bodyRef}>
              {history.map((line, i) => (
                <p key={i} className={line.startsWith("$") ? "cmd" : ""}>
                  {line}
                </p>
              ))}
            </div>
            <form onSubmit={submit}>
              <span>$</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                aria-label="Command"
              />
            </form>
            <Avatar mood={mood} className="term-avatar" />
          </div>
        </div>
      )}
    </>
  );
}
