export const EMAIL = "rajurpalleshubham1802@gmail.com";
export const GITHUB = "https://github.com/Shubham-Rajurpalle";
export const LINKEDIN = "https://www.linkedin.com/in/shubham-rajurpalle/";
export const RESUME = "/Software_engineer_shubham_rajurpalle.pdf";

export const HIGHLIGHTS = [
  { value: "70–80 ms", label: "Airport search latency, down from ~250 ms" },
  { value: "728", label: "Automated tests in PayForge" },
  { value: "2", label: "Backend systems designed and deployed" },
  { value: "2×", label: "Hackathon 1st Runner-Up, as team lead" },
];

export const TRAVELX = {
  role: "Backend Engineer",
  company: "TravelX",
  period: "Jan 2026 – Present",
  note: "Intern Jan–Jun 2026 · Full-time since Jul 2026 · Pune",
  points: [
    ["Product crawlers", "Own the Playwright and Puppeteer crawlers on Google Cloud. They survive VM preemption."],
    ["Search 3× faster", "Airport search on Apache Solr: ~250 ms → 70–80 ms, with typo-tolerant suggestions."],
    ["Zero-restart reloads", "Reference data refreshes through an API, with no service restart."],
    ["Smart alerting", "Booking failures go straight to the right partner's support channel."],
    ["APIs and CI/CD", "Spring Boot REST APIs, Liquibase, Redis caching; Jenkins for 2 services × 4 environments."],
  ],
  stack: ["Java", "Spring Boot", "Apache Solr", "Redis", "Liquibase", "Playwright", "Puppeteer", "Google Cloud", "Jenkins"],
};

export const EARLIER_ROLE = {
  role: "React Native Developer (Freelance)",
  company: "OrderHub",
  period: "Dec 2024 – Jan 2025",
  text: "Designed app flows, Figma wireframes and the Redux and Firebase data structure for an e-commerce seller app.",
};

export const PROJECTS = [
  {
    id: "payforge",
    name: "PayForge",
    kind: "Payment gateway",
    url: "https://payforge.onrender.com",
    summary:
      "A Stripe-style payment API: authorize, capture, refund, webhooks, fraud checks, 3-D Secure and disputes.",
    proof: ["No double charges", "Rate-limited", "Survives bank timeouts"],
    decisions: [
      ["Exactly-once charging", "Idempotency keys are unique per merchant and claimed with INSERT … ON CONFLICT DO NOTHING plus a hash of the request body. A retry gets the stored response; a reused key with a different body is rejected."],
      ["Known state before every bank call", "A payment is committed as PROCESSING or CAPTURE_PENDING before the bank is called. A timeout therefore leaves a recorded, unknown outcome that reconciliation resolves, never a blind retry."],
      ["Reliable events", "A transactional outbox is claimed with FOR UPDATE SKIP LOCKED and published to Kafka keyed by payment ID. Consumers are idempotent, so redelivery is harmless."],
      ["Signed webhooks", "HMAC over a timestamp and the body (t=…, v1=…), verified with a tolerance window and constant-time comparison. Merchant URLs are checked against private and loopback addresses after DNS resolution."],
      ["Fair rate limiting", "An atomic Redis Lua token bucket per API key and plan; over-limit requests get 429 with Retry-After."],
    ],
    stack: ["Java 21", "Spring Boot 4", "PostgreSQL", "Redis", "Kafka", "Liquibase", "Testcontainers", "React"],
    liveNote:
      "Free hosting: simulated bank, no Kafka online, first load takes ~1 min.",
  },
  {
    id: "forgeai",
    name: "ForgeAI",
    kind: "AI app builder",
    url: "https://forgeai-fco5.onrender.com",
    summary:
      "Describe an app, get Spring Boot code streamed back live, grounded by RAG and billed in credits.",
    proof: ["Streams live", "RAG-grounded", "Refunds unused credits"],
    decisions: [
      ["Reactive end to end", "Spring WebFlux, R2DBC and Server-Sent Events, with BlockHound in tests to prove nothing blocks the event loop."],
      ["Credits that cannot leak", "Credits are reserved before the model is called, then captured or refunded in the same reactive chain (Flux.usingWhen), including when the client disconnects mid-stream."],
      ["One model subscription", "The token stream is consumed once and heartbeats stop on a completion signal, so a generation is never paid for twice."],
      ["Grounded generation", "Relevant templates are retrieved from pgvector (HNSW, cosine) and added to a versioned prompt; every generation records the prompt version and model."],
      ["Isolated execution", "Generated code runs only in a locked-down container: no network egress, read-only filesystem, dropped capabilities and resource limits, reached through a Docker socket proxy."],
    ],
    stack: ["Java 21", "Spring WebFlux", "Spring AI", "R2DBC", "PostgreSQL + pgvector", "Redis", "Docker"],
    liveNote:
      "Free hosting: stand-in AI model, code sandbox off online.",
  },
];

export const APPS = [
  {
    name: "CricXone",
    image: "/img/cricxone.webp",
    line: "Live cricket scores, fan chat and memes with AI content filtering.",
    note: "Android · Kotlin · Firebase",
    code: `${GITHUB}/Cric`,
    demo: "https://appetize.io/app/b_inc3wwr2nmcjpzqivlnpkzrl64",
  },
  {
    name: "CampusCore",
    image: "/img/campuscore.webp",
    line: "Role-based college management app with QR login. Team lead.",
    note: "1st Runner-Up · HackFusion, 100+ teams",
    code: `${GITHUB}/HackFusion`,
    demo: "https://appetize.io/app/b_mgurgbgitawf5mlnkzfjxfhxm4",
  },
  {
    name: "JobIt",
    image: "/img/jobit.webp",
    line: "AI resume tailoring and mock interviews. Team lead.",
    note: "1st Runner-Up · Hackspectra, 50+ teams",
    code: `${GITHUB}/JobIt`,
    demo: "https://appetize.io/app/b_fd7aymu3xjblrsjuyzgzakjqly",
  },
];

export const SKILLS: [string, string][] = [
  ["Languages", "Java, Kotlin, SQL, C++"],
  ["Backend", "Spring Boot, Spring MVC, WebFlux, Spring Security, JPA / Hibernate, REST"],
  ["Data & messaging", "PostgreSQL, Redis, Apache Solr, Kafka, pgvector, Liquibase, Flyway"],
  ["Crawling", "Playwright, Puppeteer, Scrapy"],
  ["Cloud & delivery", "Google Cloud, Docker, Jenkins, GitHub Actions, Linux, Maven"],
  ["Testing", "JUnit, Mockito, Testcontainers"],
  ["Mobile", "Android, Jetpack Compose, Firebase"],
];
