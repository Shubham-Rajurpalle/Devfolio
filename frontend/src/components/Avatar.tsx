export const MOODS = [
  "deadpan",
  "tired",
  "low",
  "worried",
  "thinking",
  "happy",
  "surprised",
  "laughing",
  "shocked",
  "smug",
] as const;

export type Mood = (typeof MOODS)[number];

/** All faces are stacked and cross-faded, so a change of mood never flashes blank. */
export function Avatar({ mood, className = "" }: { mood: Mood; className?: string }) {
  return (
    <div className={`avatar ${className}`} role="img" aria-label={`Cartoon of Shubham, looking ${mood}`}>
      {MOODS.map((m) => (
        <img key={m} src={`/avatar/${m}.webp`} alt="" className={m === mood ? "on" : ""} draggable={false} />
      ))}
    </div>
  );
}
