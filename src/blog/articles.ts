import type { Article } from "./types";

const AUTHOR = { name: "Nur Wachid", role: "Senior Software Engineer" };

export const ARTICLES: Article[] = [
  {
    id: "queue-design-decision",
    title: "The queue is a design decision",
    slug: "the-queue-is-a-design-decision",
    excerpt:
      "A queue is not a performance trick. It is a promise about time, failure, and who waits when the system is busy.",
    subtitle: "Async work changes the contract with the caller. Write that contract down.",
    cover_image: "/scroll-world/stills/still_02_code_to_system.png",
    author: AUTHOR,
    category: "Systems",
    tags: ["queues", "async", "contracts"],
    published_at: "2026-11-18",
    updated_at: "2026-11-20",
    reading_time: 8,
    seo_title: "The queue is a design decision · Nur Wachid",
    seo_description:
      "Why a queue is a contract about time, retries, and failure — not just a way to make an API feel faster.",
    status: "published",
    featured: true,
    content: [
      {
        type: "p",
        text: "Teams add a queue when a request starts timing out. That is a reasonable reflex. It is also how a hidden second system appears, with its own failure modes, its own lag, and its own idea of “done.”",
      },
      { type: "h2", id: "what-the-caller-is-promised", text: "What the caller is promised" },
      {
        type: "p",
        text: "A synchronous handler says: wait here, I will finish or I will fail. A queued handler says: I accepted the work. Those are different products. If the UI still behaves as if the first promise holds, the architecture is lying.",
      },
      {
        type: "blockquote",
        text: "Accepted is not completed. If the product cannot show the difference, the queue is not ready.",
      },
      {
        type: "h2",
        id: "three-questions-before-the-broker",
        text: "Three questions before the broker",
      },
      {
        type: "ol",
        items: [
          "What happens if the worker dies after taking the message?",
          "What happens if the same message is delivered twice?",
          "Who is allowed to observe lag, and what do they do when it grows?",
        ],
      },
      {
        type: "p",
        text: "If those answers are “we will see,” the queue will still run. It will just run as an incident generator.",
      },
      { type: "h3", id: "idempotency-is-the-real-api", text: "Idempotency is the real API" },
      {
        type: "p",
        text: "Retries are not optional. Brokers redeliver. Workers crash. The handler must be safe to run again with the same idempotency key.",
      },
      { type: "h4", id: "keys-not-guesses", text: "Keys, not guesses" },
      {
        type: "p",
        text: "An idempotency key is a name for one attempt at one piece of work. Generate it at the edge. Store it with the result. Do not invent a new key because a timeout made the caller nervous.",
      },
      { type: "h5", id: "what-to-store", text: "What to store with the key" },
      {
        type: "p",
        text: "Store enough to replay the original answer: status, identifiers, and the time the work finished. A boolean “seen” flag is not a result.",
      },
      { type: "h6", id: "expiry", text: "Expiry" },
      {
        type: "p",
        text: "Keys can expire after the retry window. They should not expire while a caller is still allowed to try again.",
      },
      {
        type: "code",
        language: "ts",
        code: "async function handle(job: Job) {\n  const seen = await store.claim(job.idempotencyKey);\n  if (!seen) return;\n  await fulfill(job);\n  await store.complete(job.idempotencyKey);\n}",
      },
      { type: "h2", id: "lag-is-a-product-signal", text: "Lag is a product signal" },
      {
        type: "p",
        text: "Queue depth is not an infrastructure vanity metric. It is the number of promises the system has made and not kept. Put it on the same dashboard as error rate.",
      },
      {
        type: "table",
        caption: "What to watch once work is asynchronous",
        headers: ["Signal", "What it means", "First response"],
        rows: [
          [
            "Age of oldest message",
            "A caller has been waiting too long",
            "Scale workers or shed load",
          ],
          ["Redelivery rate", "Handlers are crashing or timing out", "Inspect poison messages"],
          ["Dead-letter depth", "Work has left the happy path", "Page the owner, do not ignore"],
        ],
      },
      {
        type: "image",
        src: "/scroll-world/stills/still_02_code_to_system.png",
        alt: "A miniature systems landscape used as a stand-in cover for async architecture notes",
        caption: "The stack is the story. The queue is one chapter, not a footnote.",
      },
      { type: "h2", id: "write-the-contract", text: "Write the contract" },
      {
        type: "ul",
        items: [
          "Name the acceptance response separately from completion.",
          "Give every job an idempotency key.",
          "Decide the retry budget before the first outage.",
          "Make lag visible to the people who own the product.",
        ],
      },
      {
        type: "p",
        text: "A queue earns its place when the team can explain what “later” means. Until then it is just a slower way to lose work.",
      },
    ],
  },
  {
    id: "readiness-not-liveness",
    title: "Readiness is not liveness",
    slug: "readiness-is-not-liveness",
    excerpt:
      "A process can be alive and still be the wrong place to send traffic. Health checks should say which question they answer.",
    subtitle: "Two probes, two jobs. Mixing them is how a restart loop starts.",
    cover_image: "/scroll-world/stills/still_04_invisible_infra.png",
    author: AUTHOR,
    category: "Reliability",
    tags: ["health checks", "kubernetes", "restarts"],
    published_at: "2026-11-04",
    updated_at: "2026-11-04",
    reading_time: 6,
    seo_title: "Readiness is not liveness · Nur Wachid",
    seo_description:
      "Liveness asks if a process should be restarted. Readiness asks if it should receive traffic. Keep those questions apart.",
    status: "published",
    content: [
      {
        type: "p",
        text: "A liveness probe asks: should this process be killed and started again? A readiness probe asks: should this process receive traffic right now? Those are different questions. A single `/health` endpoint that answers both will eventually answer neither.",
      },
      { type: "h2", id: "alive-and-unready", text: "Alive and unready" },
      {
        type: "p",
        text: "A service can be running while it warms a cache, drains connections, or waits on a dependency. Killing it at that moment creates more work, not less. Mark it unready. Leave it alive.",
      },
      {
        type: "code",
        language: "ts",
        code: 'app.get("/live", () => ({ ok: true }));\napp.get("/ready", async () => {\n  const db = await pingDb();\n  return { ok: db && !shuttingDown };\n});',
      },
      { type: "h2", id: "do-not-probe-the-world", text: "Do not probe the whole world" },
      {
        type: "p",
        text: "If readiness fails whenever any downstream blips, one slow dependency takes the whole fleet out of rotation. Check what this process needs in order to do useful work. Do not turn readiness into a distributed systems exam.",
      },
      {
        type: "ul",
        items: [
          "Liveness: the event loop is moving and the process is not wedged.",
          "Readiness: this instance can take a request without immediately failing.",
          "Startup: give slow boots time before liveness is allowed to kill them.",
        ],
      },
      {
        type: "blockquote",
        text: "Restarting a healthy process because a neighbor is sick is how a small outage becomes a rolling one.",
        cite: "On-call notes",
      },
      {
        type: "p",
        text: "Write the probes as product decisions. Then the orchestrator can do the boring part.",
      },
    ],
  },
  {
    id: "cache-is-a-contract",
    title: "The cache is a contract",
    slug: "the-cache-is-a-contract",
    excerpt: "A cache without an invalidation story is a second source of truth that nobody owns.",
    subtitle: "Speed is the easy part. Staleness is the design.",
    cover_image: "/scroll-world/stills/still_03_architecture.png",
    author: AUTHOR,
    category: "Infrastructure",
    tags: ["cache", "consistency", "ttl"],
    published_at: "2026-10-22",
    updated_at: "2026-10-23",
    reading_time: 7,
    seo_title: "The cache is a contract · Nur Wachid",
    seo_description:
      "Treat cache TTL, invalidation, and stampede control as a contract with readers, not as an afterthought.",
    status: "published",
    content: [
      {
        type: "p",
        text: "Caching is sold as a latency win. The harder question is what a reader is allowed to believe. If two users can see two versions of the same record and the product has no language for that, the cache is already a bug.",
      },
      { type: "h2", id: "name-the-staleness", text: "Name the staleness" },
      {
        type: "p",
        text: "Every cache has a maximum age, even if nobody wrote it down. TTL is that sentence. Invalidation is the exception path. Both belong in the design, next to the read path.",
      },
      { type: "h3", id: "stampede", text: "The stampede is part of the contract" },
      {
        type: "p",
        text: "When a hot key expires, every request misses together. Without a lock, a singleflight, or a stale-while-revalidate window, the cache amplifies load instead of absorbing it.",
      },
      {
        type: "code",
        language: "ts",
        code: "const value = await cache.get(key);\nif (value) return value;\nreturn singleflight(key, () => loadAndFill(key));",
      },
      {
        type: "table",
        caption: "Cache choices that should be explicit",
        headers: ["Choice", "Reader sees", "Cost"],
        rows: [
          ["Short TTL", "Fresher data", "More origin load"],
          ["Long TTL", "Older data", "Harder invalidation"],
          ["Stale-while-revalidate", "Slightly old, always fast", "Need a refresh budget"],
        ],
      },
      {
        type: "p",
        text: "Pick the staleness the product can explain. Then pick the cache.",
      },
    ],
  },
  {
    id: "trace-the-request",
    title: "Trace the request you cannot see",
    slug: "trace-the-request-you-cannot-see",
    excerpt:
      "Logs tell you what one process believed. A trace tells you where the time went after the request left that process.",
    subtitle: "Observability starts when the story crosses a boundary.",
    cover_image: "/scroll-world/stills/still_04_invisible_infra.png",
    author: AUTHOR,
    category: "Infrastructure",
    tags: ["tracing", "observability", "latency"],
    published_at: "2026-10-09",
    updated_at: "2026-10-09",
    reading_time: 6,
    seo_title: "Trace the request you cannot see · Nur Wachid",
    seo_description:
      "Use traces to follow a request across services, queues, and caches when logs alone cannot explain latency.",
    status: "published",
    content: [
      {
        type: "p",
        text: "The first incident review usually starts with logs. That works until the slow part happened in a service nobody grepped. Distributed traces exist so the request can carry its own timeline.",
      },
      { type: "h2", id: "propagate-the-context", text: "Propagate the context" },
      {
        type: "p",
        text: "A trace that stops at the first hop is a log with extra steps. Pass the context through HTTP, through the queue, and through the worker. If a boundary drops the identifier, that boundary is where the story goes dark.",
      },
      {
        type: "embed",
        src: "/scroll-world/vid/04_invisible_infra.mp4",
        title: "Infrastructure flythrough used as a short visual for the invisible layer",
        caption: "The useful systems are often the ones the user never sees.",
      },
      { type: "h2", id: "sample-with-intent", text: "Sample with intent" },
      {
        type: "p",
        text: "Keep every error and every slow request. Sample the happy path. A trace store full of identical successes will hide the one request that waited on a lock.",
      },
      {
        type: "ul",
        items: [
          "One trace id from the edge to the last worker.",
          "Span names that match the architecture diagram.",
          "Attributes for tenant, route, and queue, not for secrets.",
        ],
      },
      {
        type: "p",
        text: "If you cannot follow one request across the system, you do not yet operate the system. You operate a collection of processes.",
      },
    ],
  },
  {
    id: "agents-need-architecture",
    title: "Agents need architecture, not just prompts",
    slug: "agents-need-architecture-not-just-prompts",
    excerpt:
      "An assistant that can edit a repository still needs boundaries, tools, and a human who owns the decision.",
    subtitle: "The model is a collaborator. The system around it is the product.",
    cover_image: "/scroll-world/stills/still_05_ai_engineer.png",
    author: AUTHOR,
    category: "AI",
    tags: ["agents", "tooling", "review"],
    published_at: "2026-09-28",
    updated_at: "2026-09-30",
    reading_time: 7,
    seo_title: "Agents need architecture, not just prompts · Nur Wachid",
    seo_description:
      "AI coding agents need tool boundaries, review, and architecture constraints — not only a longer prompt.",
    status: "published",
    content: [
      {
        type: "p",
        text: "A prompt can describe a task. It cannot decide which files are in scope, which tests must pass, or who is allowed to merge. Those are architecture decisions. If they live only in someone’s head, the agent will invent them.",
      },
      { type: "h2", id: "tools-are-the-api", text: "Tools are the API" },
      {
        type: "p",
        text: "Give the agent a small set of tools with clear failure modes: read, search, edit, test. Do not give it a shell and hope. Every tool is a permission.",
      },
      {
        type: "code",
        language: "txt",
        code: "allowed: read, search, edit, test\nblocked: secrets, production deploys, force push\nrequired: tests for the files that changed",
      },
      { type: "h2", id: "human-owns-the-merge", text: "A human owns the merge" },
      {
        type: "p",
        text: "The agent can draft. The engineer still decides whether the change belongs in the system. Review is not a lack of trust in the model. It is how architecture survives contact with generated code.",
      },
      {
        type: "blockquote",
        text: "If the agent cannot explain the failure mode, the change is not finished.",
      },
      {
        type: "p",
        text: "Treat the model as a fast colleague with no production pager. Build the rails accordingly.",
      },
    ],
  },
  {
    id: "failure-modes-in-the-design",
    title: "Failure modes belong in the design doc",
    slug: "failure-modes-belong-in-the-design-doc",
    excerpt:
      "If the design only describes the happy path, the first outage will write the rest of the document for you.",
    subtitle: "Name the break before production names it.",
    cover_image: "/scroll-world/stills/still_03_architecture.png",
    author: AUTHOR,
    category: "Systems",
    tags: ["design", "failure", "reviews"],
    published_at: "2026-09-12",
    updated_at: "2026-09-12",
    reading_time: 5,
    seo_title: "Failure modes belong in the design doc · Nur Wachid",
    seo_description:
      "A design doc should name timeouts, retries, and partial failure before the first incident does.",
    status: "published",
    content: [
      {
        type: "p",
        text: "Most design docs describe how a request succeeds. Production spends its interesting hours on the other cases: the dependency that hangs, the disk that fills, the deploy that half-finishes.",
      },
      { type: "h2", id: "a-short-failure-section", text: "A short failure section" },
      {
        type: "ol",
        items: [
          "What happens if this call times out?",
          "What happens if it succeeds twice?",
          "What happens if it succeeds here and fails downstream?",
          "Who notices, and how?",
        ],
      },
      {
        type: "p",
        text: "Four questions will not catch every outage. They will catch the ones that come from silence.",
      },
      { type: "h3", id: "partial-success", text: "Partial success is a state" },
      {
        type: "p",
        text: "Payment captured, email not sent. Row written, cache not cleared. If the design has no name for those states, operators will invent one at 3am.",
      },
      {
        type: "p",
        text: "Write the failure modes next to the sequence diagram. The diagram is the happy path. The list is the system.",
      },
    ],
  },
  {
    id: "backpressure-is-kindness",
    title: "Backpressure is a kindness",
    slug: "backpressure-is-a-kindness",
    excerpt:
      "Accepting every request is not generosity. It is how a busy system turns overload into collapse.",
    subtitle: "Say no while you can still say it quickly.",
    cover_image: "/scroll-world/stills/still_01_terminal.png",
    author: AUTHOR,
    category: "Reliability",
    tags: ["backpressure", "load", "timeouts"],
    published_at: "2026-08-30",
    updated_at: "2026-08-30",
    reading_time: 5,
    seo_title: "Backpressure is a kindness · Nur Wachid",
    seo_description:
      "Reject or slow work early so overload stays a controlled signal instead of a cascading failure.",
    status: "published",
    content: [
      {
        type: "p",
        text: "When a service is full, the polite response is a fast refusal. The impolite response is to accept the work, queue it in memory, and let every caller wait until the process dies.",
      },
      { type: "h2", id: "shed-early", text: "Shed early" },
      {
        type: "p",
        text: "Bound the queue. Bound the concurrency. Return a clear error with a retry hint. Callers can back off. A hung request teaches them nothing.",
      },
      {
        type: "code",
        language: "http",
        code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 2\n\n{"error":"busy"}',
      },
      {
        type: "p",
        text: "Backpressure is how a system stays honest about capacity. Capacity that is never admitted will be discovered as latency, then as timeouts, then as a restart.",
      },
    ],
  },
  {
    id: "schema-is-architecture",
    title: "Schema is architecture",
    slug: "schema-is-architecture",
    excerpt: "The tables outlive the handlers. A careless column becomes a permanent argument.",
    subtitle: "Persistent state is the part of the system you cannot redeploy away.",
    cover_image: "/scroll-world/stills/still_06_projects.png",
    author: AUTHOR,
    category: "Systems",
    tags: ["schema", "data", "migrations"],
    published_at: "2026-08-14",
    updated_at: "2026-08-16",
    reading_time: 6,
    seo_title: "Schema is architecture · Nur Wachid",
    seo_description:
      "Treat database schema as architecture: names, constraints, and migrations that other services will live with.",
    status: "published",
    content: [
      {
        type: "p",
        text: "Handlers can be rewritten in an afternoon. A column that means two things will still mean two things next year. Schema is the architecture that survives the rewrite.",
      },
      { type: "h2", id: "constraints-are-documentation", text: "Constraints are documentation" },
      {
        type: "p",
        text: "A foreign key, a uniqueness rule, a not-null: these are sentences the database will enforce when a tired handler forgets. Put the invariant where it cannot be skipped.",
      },
      {
        type: "table",
        caption: "Schema choices that leak into every service",
        headers: ["Choice", "Later cost"],
        rows: [
          ["Nullable “for now”", "Every reader invents a default"],
          ["Status as free text", "Reports disagree about what shipped"],
          ["No migration plan", "Deploys become downtime"],
        ],
      },
      { type: "h2", id: "expand-then-contract", text: "Expand, then contract" },
      {
        type: "p",
        text: "Add the new column. Write both. Backfill. Switch readers. Remove the old column. Skipping a step is how a migration becomes an incident.",
      },
      {
        type: "image",
        src: "/scroll-world/stills/still_06_projects.png",
        alt: "Project gallery still used as a visual for shipped systems notes",
        caption: "Shipped systems keep their schema long after the first handler is gone.",
      },
      {
        type: "p",
        text: "Name things so a stranger can read the table without the original author in the room. That stranger is the future team.",
      },
    ],
  },
];
