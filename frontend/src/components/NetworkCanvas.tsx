import { useEffect, useRef } from "react";

/** A rotating 3D network with "requests" travelling along it, drawn on a plain canvas. */
export function NetworkCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let angle = 0.6;
    const mouse = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };

    const COUNT = 96;
    const points = Array.from({ length: COUNT }, (_, i) => {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.399963; // golden angle: an even spread over a sphere
      return { x: Math.cos(a) * r, y, z: Math.sin(a) * r };
    });
    const edges: [number, number][] = [];
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const a = points[i];
        const b = points[j];
        if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.48) edges.push([i, j]);
      }
    }
    const packets = Array.from({ length: 22 }, (_, i) => ({
      edge: Math.floor(Math.random() * edges.length),
      t: Math.random(),
      speed: 0.005 + Math.random() * 0.009,
      color: i % 5 === 0 ? "251,191,36" : "94,234,212",
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      eased.x += (mouse.x - eased.x) * 0.04;
      eased.y += (mouse.y - eased.y) * 0.04;
      if (!still) angle += 0.0017;
      const ry = angle + eased.x * 0.7;
      const rx = -0.3 + eased.y * 0.4;
      const wide = width > 900;
      const radius = Math.min(width, height) * (wide ? 0.5 : 0.46);
      const cx = wide ? width * 0.74 : width * 0.5;
      const cy = height * (wide ? 0.5 : 0.3);

      const projected = points.map((p) => {
        const x1 = p.x * Math.cos(ry) - p.z * Math.sin(ry);
        const z1 = p.x * Math.sin(ry) + p.z * Math.cos(ry);
        const y1 = p.y * Math.cos(rx) - z1 * Math.sin(rx);
        const z2 = p.y * Math.sin(rx) + z1 * Math.cos(rx);
        const scale = 2.6 / (2.6 + z2);
        return { x: cx + x1 * radius * scale, y: cy + y1 * radius * scale, depth: (1 - z2) / 2, scale };
      });

      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const a = projected[i];
        const b = projected[j];
        ctx.strokeStyle = `rgba(125,160,200,${0.04 + ((a.depth + b.depth) / 2) * 0.22})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (const p of projected) {
        ctx.fillStyle = `rgba(180,215,240,${0.15 + p.depth * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4 * p.scale + p.depth, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const packet of packets) {
        if (!still) packet.t += packet.speed;
        if (packet.t > 1) {
          // Continue from the node it just reached, so it reads as one request moving on.
          const from = edges[packet.edge][1];
          const next = edges.map((e, k) => (e[0] === from ? k : -1)).filter((k) => k >= 0);
          packet.edge = next.length
            ? next[Math.floor(Math.random() * next.length)]
            : Math.floor(Math.random() * edges.length);
          packet.t = 0;
        }
        const [i, j] = edges[packet.edge];
        const a = projected[i];
        const b = projected[j];
        const x = a.x + (b.x - a.x) * packet.t;
        const y = a.y + (b.y - a.y) * packet.t;
        const depth = a.depth + (b.depth - a.depth) * packet.t;
        ctx.fillStyle = `rgba(${packet.color},${0.12 * (0.3 + depth)})`;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${packet.color},${0.35 + depth * 0.65})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      draw();
      if (visible && !still) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(loop);
    });

    resize();
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="network" aria-hidden="true" />;
}
