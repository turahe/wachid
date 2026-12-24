/* ============================================================================
   scroll-world — portable scroll-scrubbed camera-flight engine
   ----------------------------------------------------------------------------
   Framework-agnostic. Vanilla JS, zero dependencies.
   Adapted from .trae/skills/scroll-world/references/scrub-engine.js into TS.

   Asset slot layout (relative to public/):
     /scroll-world/stills/still_{slug}.{png|webp}     # posters / fallback
     /scroll-world/stills/still_{slug}-m.{png|webp}   # mobile portrait poster
     /scroll-world/vid/{slug}.mp4                     # dive clip
     /scroll-world/vid/{slug}-m.mp4                   # mobile dive clip
     /scroll-world/vid/conn_{a}_{b}.mp4               # connector clip
     /scroll-world/vid/conn_{a}_{b}-m.mp4             # mobile connector
   Any missing clip 404s: engine falls back to still-only crossfade.
   ========================================================================== */

export interface SwSectionCta {
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}

export interface SwSection {
  id: string;
  label: string;
  accent?: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  tags?: string[];
  scroll?: number;
  linger?: number;
  cta?: SwSectionCta;
  still?: string;
  stillMobile?: string;
  clip?: string;
  clipMobile?: string;
}

export interface SwConfig {
  brand?: { name: string; href?: string };
  cta?: { label: string; href: string };
  extraLinks?: { label: string; href: string }[];
  hint?: string;
  nav?: boolean;
  atmosphere?: boolean;
  diveScroll?: number;
  connScroll?: number;
  crossfade?: number;
  sections: SwSection[];
  connectors?: (string | null | undefined)[];
  connectorsMobile?: (string | null | undefined)[];
}

type AnyElem = HTMLElement;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  return n;
}
function pad(n: number) {
  return String(n).padStart(2, "0");
}
function esc(s: unknown): string {
  return String(s).replace(/[&<>"]/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;",
  );
}
function ctaBtns(cta: SwSectionCta) {
  let h = "";
  if (cta.primary)
    h += `<a class="sw-btn sw-btn--primary" href="${esc(cta.primary.href || "#")}">${esc(cta.primary.label)}</a>`;
  if (cta.secondary)
    h += `<a class="sw-btn sw-btn--ghost" href="${esc(cta.secondary.href || "#")}">${esc(cta.secondary.label)}</a>`;
  return h;
}

/* ---------- helpers exported for future testing -------------------------- */
function seedParticles(host: HTMLDivElement | null | undefined, reduce: boolean) {
  if (!host || reduce) return;
  const kinds = ["dot", "dot", "ring"];
  const seeds = [
    7, 23, 41, 58, 71, 88, 12, 34, 52, 66, 83, 95, 18, 29, 47, 63, 77, 91, 5, 38, 55, 69, 82, 97,
  ];
  for (let k = 0; k < 20; k++) {
    const s = document.createElement("span");
    s.className = "sw-pt sw-pt--" + (kinds[k % kinds.length] || "dot");
    s.style.left = seeds[k % seeds.length] + "vw";
    s.style.top = (((seeds[(k * 3) % seeds.length] || 0) * 1.3) % 100) + "vh";
    s.style.setProperty(
      "--sw-sc",
      (0.5 + (((seeds[(k * 5) % seeds.length] || 0) % 60) / 60) * 1.1).toFixed(2),
    );
    const dur = 14 + ((seeds[(k * 7) % seeds.length] || 0) % 22);
    s.style.animationDuration = dur + "s";
    s.style.animationDelay = -((seeds[(k * 2) % seeds.length] || 0) % dur) + "s";
    host.appendChild(s);
  }
}

function injectCSS() {
  if (document.getElementById("sw-css")) return;
  const css = `
  .sw-root{--sw-bg:#050505;--sw-ink:#F5F5F5;--sw-ink-soft:#B0B0B0;--sw-accent:#00C8E8;
    --sw-font-display:var(--font-display,"Bricolage Grotesque",ui-rounded,system-ui,sans-serif);
    --sw-font-body:var(--font-body,"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif);
    color:var(--sw-ink);font-family:var(--sw-font-body);}
  .sw-root,.sw-root *{box-sizing:border-box;}
  .sw-sky{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:var(--sw-bg);}
  .sw-sky__grad{position:absolute;inset:-10%;background:linear-gradient(178deg,color-mix(in srgb,var(--sw-accent) 10%,var(--sw-bg)) 0%,var(--sw-bg) 55%,color-mix(in srgb,var(--sw-accent) 5%,var(--sw-bg)) 100%);}
  .sw-sky__glow{position:absolute;inset:0;background:radial-gradient(60% 42% at 74% 16%,color-mix(in srgb,var(--sw-accent) 18%,transparent),transparent 70%),radial-gradient(46% 34% at 50% 50%,color-mix(in srgb,#fff 22%,transparent),transparent 70%);}
  .sw-particles{position:absolute;inset:-6% -2%;will-change:transform;}
  .sw-pt{position:absolute;width:13px;height:13px;transform:scale(var(--sw-sc,1));opacity:0;animation:sw-drift linear infinite;}
  .sw-pt::before{content:"";position:absolute;inset:0;border-radius:50%;}
  .sw-pt--dot::before{background:radial-gradient(circle at 34% 30%,color-mix(in srgb,var(--sw-accent) 68%,#000),#000 82%);}
  .sw-pt--ring::before{background:transparent;border:2px solid color-mix(in srgb,var(--sw-accent) 55%,transparent);}
  @keyframes sw-drift{0%{opacity:0;transform:scale(var(--sw-sc)) translate(0,12vh) rotate(0)}12%{opacity:.45}88%{opacity:.4}100%{opacity:0;transform:scale(var(--sw-sc)) translate(4vw,-22vh) rotate(210deg)}}
  .sw-scrollbar{position:fixed;top:0;left:0;right:0;height:3px;z-index:60;background:color-mix(in srgb,var(--sw-accent) 14%,transparent);}
  .sw-scrollbar span{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:var(--sw-accent);}
  .sw-topbar{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:clamp(14px,2.4vw,26px) clamp(18px,5vw,64px);}
  .sw-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--sw-ink);}
  .sw-brand__mark{width:28px;height:28px;border-radius:7px;object-fit:cover;display:block;}
  .sw-brand__name{font-family:var(--sw-font-display);font-weight:700;font-size:1.1rem;}
  .sw-nav{display:flex;gap:4px;padding:5px;background:color-mix(in srgb,#101010 55%,transparent);backdrop-filter:blur(10px);border:1px solid color-mix(in srgb,var(--sw-accent) 18%,transparent);border-radius:999px;}
  .sw-nav__item{font:inherit;font-size:.82rem;color:var(--sw-ink-soft);border:0;background:transparent;cursor:pointer;padding:7px 14px;border-radius:999px;transition:color .25s,background .25s;text-decoration:none;display:inline-flex;align-items:center;}
  .sw-nav__item:hover{color:var(--sw-ink);} .sw-nav__item.is-active{color:#050505;background:var(--sw-accent);}
  .sw-topcta{text-decoration:none;font-weight:600;font-size:.9rem;color:#050505;background:var(--sw-ink);padding:10px 20px;border-radius:999px;white-space:nowrap;}
  .sw-stage{position:fixed;inset:0;z-index:10;pointer-events:none;}
  .sw-scene{position:absolute;inset:0;opacity:0;overflow:hidden;will-change:opacity;}
  .sw-scene__video,.sw-scene__still{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 42%;}
  .sw-scene__still{will-change:transform;background:var(--sw-bg);} .sw-scene.has-clip .sw-scene__still{opacity:0;} .sw-scene__video{z-index:1;}
  .sw-copylayer{position:fixed;inset:0;z-index:20;pointer-events:none;}
  .sw-copylayer::before{content:"";position:absolute;inset:0;width:min(58vw,780px);background:linear-gradient(90deg,var(--sw-bg) 0%,color-mix(in srgb,var(--sw-bg) 82%,transparent) 34%,color-mix(in srgb,var(--sw-bg) 40%,transparent) 62%,transparent 100%);}
  .sw-copy{position:absolute;left:clamp(18px,5vw,64px);top:50%;transform:translateY(-50%);width:min(42vw,460px);opacity:0;will-change:opacity,transform;}
  .sw-copy__num{font-family:var(--font-mono),ui-monospace,Menlo,monospace;font-size:.74rem;letter-spacing:.12em;color:var(--sw-ink-soft);}
  .sw-copy__eyebrow{display:block;margin-top:18px;font-family:var(--sw-font-display);font-weight:700;font-size:.8rem;letter-spacing:.16em;text-transform:uppercase;color:var(--sw-accent);}
  .sw-copy__title{font-family:var(--sw-font-display);font-weight:700;color:var(--sw-ink);font-size:clamp(2rem,4.4vw,3.5rem);line-height:1.03;margin:12px 0 0;letter-spacing:-.01em;text-shadow:0 2px 20px color-mix(in srgb,var(--sw-bg) 70%,transparent);}
  .sw-copy__body{margin-top:18px;font-size:clamp(1rem,1.25vw,1.14rem);line-height:1.55;color:color-mix(in srgb,var(--sw-ink) 80%,var(--sw-ink-soft));max-width:40ch;text-shadow:0 1px 12px color-mix(in srgb,var(--sw-bg) 90%,transparent);}
  .sw-copy__tags{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:24px 0 0;padding:0;}
  .sw-copy__tags li{font-size:.82rem;font-weight:600;color:color-mix(in srgb,var(--sw-accent) 82%,#000);padding:7px 14px;border-radius:999px;background:color-mix(in srgb,var(--sw-accent) 14%,#0a0a0a);border:1px solid color-mix(in srgb,var(--sw-accent) 30%,transparent);}
  .sw-copy__cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px;pointer-events:auto;}
  .sw-btn{text-decoration:none;font-weight:600;font-size:.95rem;padding:13px 24px;border-radius:999px;transition:transform .2s;}
  .sw-btn--primary{color:#050505;background:var(--sw-accent);} .sw-btn--primary:hover{transform:translateY(-2px);}
  .sw-btn--ghost{color:var(--sw-ink);border:1.5px solid color-mix(in srgb,var(--sw-ink) 28%,transparent);} .sw-btn--ghost:hover{transform:translateY(-2px);}
  .sw-route{position:fixed;right:clamp(14px,2.4vw,30px);top:50%;z-index:40;transform:translateY(-50%);display:flex;flex-direction:column;gap:22px;padding:18px 10px;}
  .sw-route::before{content:"";position:absolute;left:50%;top:22px;bottom:22px;width:2px;transform:translateX(-50%);background:var(--sw-accent);opacity:.28;}
  .sw-route__dot{position:relative;border:0;background:transparent;cursor:pointer;width:14px;height:14px;display:grid;place-items:center;}
  .sw-route__dot i{width:9px;height:9px;border-radius:50%;background:color-mix(in srgb,var(--sw-accent) 40%,transparent);transition:transform .3s,background .3s,box-shadow .3s;}
  .sw-route__dot:hover i{transform:scale(1.25);background:var(--sw-accent);}
  .sw-route__dot.is-active i{background:var(--sw-accent);transform:scale(1.4);box-shadow:0 0 0 5px color-mix(in srgb,var(--sw-accent) 22%,transparent);}
  .sw-route__label{position:absolute;right:24px;top:50%;transform:translateY(-50%) translateX(6px);white-space:nowrap;font-size:.78rem;font-weight:600;color:var(--sw-ink);background:color-mix(in srgb,#0a0a0a 90%,transparent);backdrop-filter:blur(6px);padding:5px 11px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;border:1px solid color-mix(in srgb,var(--sw-accent) 14%,transparent);}
  .sw-route__dot:hover .sw-route__label,.sw-route__dot.is-active .sw-route__label{opacity:1;transform:translateY(-50%) translateX(0);}
  .sw-hint{position:fixed;left:50%;bottom:26px;z-index:30;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;font-size:.76rem;letter-spacing:.14em;text-transform:uppercase;color:var(--sw-ink-soft);transition:opacity .3s;}
  .sw-hint i{width:22px;height:34px;border-radius:12px;border:2px solid color-mix(in srgb,var(--sw-ink) 30%,transparent);position:relative;}
  .sw-hint i::after{content:"";position:absolute;left:50%;top:7px;width:4px;height:7px;border-radius:2px;background:var(--sw-accent);transform:translateX(-50%);animation:sw-wheel 1.7s ease-in-out infinite;}
  @keyframes sw-wheel{0%{opacity:0;top:6px}40%{opacity:1}100%{opacity:0;top:17px}}
  .sw-track{position:relative;z-index:1;width:100%;pointer-events:none;}
  @media (max-width:860px){
    .sw-nav__item:not(.sw-nav__page){display:none;}
    .sw-nav{padding:4px;}
    .sw-copylayer::before{width:100%;height:62%;top:auto;bottom:0;background:linear-gradient(0deg,var(--sw-bg) 10%,color-mix(in srgb,var(--sw-bg) 72%,transparent) 48%,transparent 100%);}
    .sw-copy{left:clamp(18px,5vw,64px);right:clamp(18px,5vw,64px);top:auto;bottom:clamp(64px,14vh,120px);transform:none;width:auto;max-width:560px;}
    .sw-copy{bottom:calc(clamp(56px,12dvh,110px) + env(safe-area-inset-bottom));}
    .sw-copy__title{font-size:clamp(1.9rem,7.5vw,2.7rem);}
    .sw-copy__body{max-width:none;font-size:clamp(.98rem,3.6vw,1.1rem);} .sw-scene__video,.sw-scene__still{object-position:center 46%;}
    .sw-hint{bottom:calc(20px + env(safe-area-inset-bottom));}
    .sw-route{gap:16px;right:6px;} .sw-route__label{display:none;}
  }
  @media (max-width:860px) and (orientation:portrait){
    .sw-scene__video,.sw-scene__still{object-position:center 44%;}
  }
  @media (hover:none) and (pointer:coarse){
    .sw-route{padding:14px 6px;}
    .sw-route__dot{width:28px;height:28px;}
    .sw-btn{padding:15px 26px;}
  }
  @media (prefers-reduced-motion:reduce){ .sw-hint i::after{animation:none;} .sw-pt{display:none;} }
  `;
  const style = document.createElement("style");
  style.id = "sw-css";
  style.textContent = "@layer sw {\n" + css + "\n}";
  document.head.appendChild(style);
}

/* ---------- engine -------------------------------------------------------- */
export interface SwHandle {
  destroy: () => void;
}

export function mountScrollWorld(container: HTMLElement, config: SwConfig): SwHandle {
  const reduce =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const smallMQ =
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 860px)")
      : ({ matches: false } as MediaQueryList);
  const isMobile = () => coarse || smallMQ.matches;
  const SECTIONS = config.sections || [];
  const CONNECTORS = config.connectors || [];
  const CONNECTORS_M = config.connectorsMobile || [];
  const DIVE_W = config.diveScroll || 1.3;
  const CONN_W = config.connScroll || 0.9;
  const CROSSFADE = config.crossfade != null ? config.crossfade : 0.12;
  const N = SECTIONS.length;
  if (!N) return { destroy: () => {} };

  injectCSS();
  container.classList.add("sw-root");
  container.style.position = "relative";

  // Segment chain
  type Seg = {
    kind: "dive" | "conn";
    si: number;
    clip?: string;
    clipM?: string;
    still?: string;
    stillM?: string;
    accent?: string;
    w: number;
    linger?: number;
    start: number;
    end: number;
    el: AnyElem;
    img: HTMLImageElement;
    video: HTMLVideoElement | null;
    hasClip: boolean;
    loading: boolean;
    ready: boolean;
    cur: number;
    target: number;
    visible: boolean;
  };
  const SEGMENTS: Seg[] = [];
  (SECTIONS as Array<SwSection & { _seg?: Seg }>).forEach((s, i) => {
    const dive: Seg = {
      kind: "dive",
      si: i,
      clip: s.clip,
      clipM: s.clipMobile,
      still: s.still,
      stillM: s.stillMobile,
      accent: s.accent,
      w: s.scroll || DIVE_W,
      linger: s.linger || 0,
      start: 0,
      end: 0,
      el: null as unknown as AnyElem,
      img: null as unknown as HTMLImageElement,
      video: null,
      hasClip: false,
      loading: false,
      ready: false,
      cur: 0,
      target: 0,
      visible: false,
    };
    SEGMENTS.push(dive);
    s._seg = dive;
    if (i < N - 1 && CONNECTORS[i]) {
      SEGMENTS.push({
        kind: "conn",
        si: i,
        clip: CONNECTORS[i] || undefined,
        clipM: CONNECTORS_M[i] || undefined,
        still: SECTIONS[i + 1].still,
        stillM: SECTIONS[i + 1].stillMobile,
        accent: SECTIONS[i + 1].accent,
        w: CONN_W,
        start: 0,
        end: 0,
        el: null as unknown as AnyElem,
        img: null as unknown as HTMLImageElement,
        video: null,
        hasClip: false,
        loading: false,
        ready: false,
        cur: 0,
        target: 0,
        visible: false,
      });
    }
  });
  const NSEG = SEGMENTS.length;

  // DOM
  const sky = el("div", "sw-sky") as HTMLDivElement;
  if (config.atmosphere !== false) {
    sky.appendChild(el("div", "sw-sky__grad"));
    sky.appendChild(el("div", "sw-sky__glow"));
  }
  const particles = el("div", "sw-particles") as HTMLDivElement;
  sky.appendChild(particles);

  const scrollbar = el("div", "sw-scrollbar") as HTMLDivElement;
  const scrollbarFill = el("span");
  scrollbar.appendChild(scrollbarFill);

  const topbar = el("div", "sw-topbar") as HTMLDivElement;
  if (config.brand) {
    const brand = el("a", "sw-brand") as HTMLAnchorElement;
    brand.href = config.brand.href || "#";
    const mark = el("img", "sw-brand__mark") as HTMLImageElement;
    mark.src = "/brand/logo-mark.png";
    mark.alt = "";
    mark.width = 28;
    mark.height = 28;
    brand.appendChild(mark);
    const nm = el("span", "sw-brand__name");
    nm.textContent = config.brand.name || "";
    brand.appendChild(nm);
    topbar.appendChild(brand);
  }
  const nav = el("nav", "sw-nav") as HTMLElement;
  if (config.nav !== false) topbar.appendChild(nav);
  if (config.cta && config.cta.label) {
    const c = el("a", "sw-topcta") as HTMLAnchorElement;
    c.href = config.cta.href || "#";
    c.textContent = config.cta.label;
    topbar.appendChild(c);
  }

  const stage = el("div", "sw-stage") as HTMLDivElement;
  const copylayer = el("div", "sw-copylayer") as HTMLDivElement;
  const route = el("div", "sw-route") as HTMLDivElement;
  const hint = el("div", "sw-hint") as HTMLDivElement;
  const hintText = el("span");
  hintText.textContent = config.hint || "scroll";
  hint.appendChild(hintText);
  hint.appendChild(el("i"));
  const track = el("div", "sw-track") as HTMLDivElement;

  [sky, scrollbar, topbar, stage, copylayer, route, hint, track].forEach((n) =>
    container.appendChild(n),
  );

  SEGMENTS.forEach((s) => {
    const scene = el("div", "sw-scene");
    scene.style.setProperty("--sw-accent", s.accent || "");
    const img = el("img", "sw-scene__still") as HTMLImageElement;
    img.alt = "";
    img.decoding = "async";
    img.loading = "lazy";
    const poster = isMobile() && s.stillM ? s.stillM : s.still;
    if (poster) img.src = poster;
    scene.appendChild(img);
    stage.appendChild(scene);
    s.el = scene;
    s.img = img;
  });

  const copies: HTMLElement[] = [];
  const dots: HTMLButtonElement[] = [];
  SECTIONS.forEach((s, i) => {
    const c = el("article", "sw-copy") as HTMLElement;
    c.style.setProperty("--sw-accent", s.accent || "");
    c.innerHTML =
      `<span class="sw-copy__num">${pad(i + 1)} / ${pad(N)}</span>` +
      (s.eyebrow ? `<span class="sw-copy__eyebrow">${esc(s.eyebrow)}</span>` : "") +
      (s.title ? `<h2 class="sw-copy__title">${esc(s.title)}</h2>` : "") +
      (s.body ? `<p class="sw-copy__body">${esc(s.body)}</p>` : "") +
      (s.tags && s.tags.length
        ? `<ul class="sw-copy__tags">${s.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
        : "") +
      (s.cta ? `<div class="sw-copy__cta">${ctaBtns(s.cta)}</div>` : "");
    copylayer.appendChild(c);
    copies.push(c);

    const dot = el("button", "sw-route__dot") as HTMLButtonElement;
    dot.type = "button";
    dot.style.setProperty("--sw-accent", s.accent || "");
    dot.innerHTML = `<span class="sw-route__label">${esc(s.label || "")}</span><i></i>`;
    dot.addEventListener("click", () => jumpTo(i));
    route.appendChild(dot);
    dots.push(dot);

    if (config.nav !== false) {
      const b = el("button", "sw-nav__item") as HTMLButtonElement;
      b.type = "button";
      b.textContent = s.label || "";
      b.addEventListener("click", () => jumpTo(i));
      nav.appendChild(b);
    }
  });

  if (config.nav !== false && config.extraLinks) {
    config.extraLinks.forEach((link) => {
      const a = el("a", "sw-nav__item sw-nav__page") as HTMLAnchorElement;
      a.href = link.href;
      a.textContent = link.label;
      nav.appendChild(a);
    });
  }

  // math
  const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (x: number) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const lingerEase = (x: number, L: number) => {
    L = clamp(L);
    const c = x - 0.5;
    return (1 - L) * x + L * (4 * c * c * c + 0.5);
  };
  let vh = typeof window !== "undefined" ? window.innerHeight : 800;
  let stageX = 0;
  let totalW = 0;
  let activeIndex = -1;
  let ticking = false;
  let laidOutW = typeof window !== "undefined" ? window.innerWidth : 1200;

  function layout() {
    vh = window.innerHeight;
    laidOutW = window.innerWidth;
    stageX = window.innerWidth > 860 ? 4 : 0;
    let off = 0;
    SEGMENTS.forEach((s) => {
      s.start = off * vh;
      off += s.w;
      s.end = off * vh;
    });
    totalW = off;
    track.style.height = totalW * vh + vh + "px";
    read();
  }

  function jumpTo(i: number) {
    const sec = SECTIONS[i] as SwSection & { _seg?: Seg };
    const seg = sec._seg;
    if (!seg) return;
    window.scrollTo({
      top: seg.start + (seg.end - seg.start) * 0.5,
      behavior: reduce ? "auto" : ("smooth" as ScrollBehavior),
    });
  }

  function loadClip(s: Seg) {
    if (reduce || s.loading || !s.clip) return;
    s.loading = true;
    const url = isMobile() && s.clipM ? s.clipM : s.clip;
    fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("404"))))
      .then((blob) => {
        const v = document.createElement("video");
        v.className = "sw-scene__video";
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.setAttribute("muted", "");
        v.setAttribute("playsinline", "");
        v.src = URL.createObjectURL(blob);
        v.addEventListener("loadedmetadata", () => {
          s.ready = true;
          read();
        });
        v.addEventListener(
          "seeked",
          () => {
            s.el.classList.add("has-clip");
          },
          { once: true },
        );
        v.addEventListener("loadeddata", () => {
          try {
            v.pause();
          } catch {
            /* noop */
          }
          if (userReady) primeVideo(v);
        });
        s.el.appendChild(v);
        s.video = v;
        s.hasClip = true;
      })
      .catch(() => {
        s.loading = false;
      });
  }

  function read() {
    const y = window.scrollY || (window.pageYOffset as number);
    const fade = CROSSFADE * vh;
    let ci = 0;
    for (let i = 0; i < NSEG; i++) if (y >= SEGMENTS[i].start) ci = i;

    for (let i = 0; i < NSEG; i++) {
      const s = SEGMENTS[i];
      if (y > s.start - 1.6 * vh && y < s.end + 1.6 * vh) loadClip(s);
      const span = s.end - s.start || 1;
      const local = clamp((y - s.start) / span, 0, 1);
      s.target = s.linger ? lingerEase(local, s.linger) : local;
      let outside = 0;
      if (y < s.start) outside = s.start - y;
      else if (y > s.end) outside = y - s.end;
      const op = smooth(1 - outside / fade);
      s.el.style.opacity = String(op);
      s.visible = op > 0.001;
      s.el.style.zIndex = i === ci ? "120" : String(100 + Math.round(op * 10));
      if (!s.hasClip || !s.ready) {
        const sc = reduce ? 1 : 1.03 + local * 0.14;
        s.img.style.transform = `translateX(${stageX - 2}vw) scale(${sc.toFixed(3)})`;
      }
    }

    for (let i = 0; i < N; i++) {
      const seg = (SECTIONS[i] as SwSection & { _seg?: Seg })._seg!;
      if (!seg) continue;
      const span = seg.end - seg.start || 1;
      const pr = clamp((y - seg.start) / span, 0, 1);
      const before = y < seg.start;
      const after = y > seg.end;
      let cop: number;
      if (i === 0) cop = after ? 0 : smooth(1 - pr / 0.62);
      else if (i === N - 1) cop = before ? 0 : smooth(pr / 0.4);
      else cop = before || after ? 0 : smooth(1 - Math.abs(pr - 0.5) / 0.5);
      const c = copies[i];
      c.style.opacity = String(cop);
      c.style.transform = reduce ? "none" : `translateY(${(0.5 - pr) * 4}vh)`;
      c.style.pointerEvents = cop > 0.5 ? "auto" : "none";
    }

    const cur = SEGMENTS[ci]!;
    let near: number;
    if (!cur) near = 0;
    else if (cur.kind === "dive") near = cur.si;
    else {
      const span = cur.end - cur.start || 1;
      near = ((y - cur.start) / span > 0.5 ? cur.si + 1 : cur.si) as number;
    }
    near = clamp(near, 0, N - 1);
    if (near !== activeIndex) {
      activeIndex = near;
      dots.forEach((d, k) => d.classList.toggle("is-active", k === near));
      nav
        .querySelectorAll(".sw-nav__item")
        .forEach((n, k) => (n as HTMLElement).classList.toggle("is-active", k === near));
      container.style.setProperty("--sw-accent", SECTIONS[near].accent || "");
    }
    scrollbarFill.style.transform = `scaleX(${clamp(y / (totalW * vh))})`;
    hint.style.opacity = String(clamp(1 - y / (0.5 * vh)));
    if (particles) particles.style.transform = `translate3d(0, ${-y * 0.05}px, 0)`;
    ticking = false;
  }

  function raf() {
    const eps = isMobile() ? 0.02 : 0.008;
    for (let i = 0; i < NSEG; i++) {
      const s = SEGMENTS[i];
      if (!s.hasClip || !s.ready || !s.video) continue;
      if (s.video.seeking) continue;
      if (!s.visible && Math.abs(s.cur - s.target) < 0.002) continue;
      s.cur += (s.target - s.cur) * (reduce ? 1 : 0.18);
      const dur = s.video.duration || 1;
      const t = clamp(s.cur, 0, 0.999) * dur;
      if (Math.abs(s.video.currentTime - t) > eps) {
        try {
          s.video.currentTime = t;
        } catch {
          /* noop */
        }
      }
    }
    requestAnimationFrame(raf);
  }

  let userReady = false;
  function primeVideo(v: HTMLVideoElement | null) {
    if (!isMobile() || !v) return;
    try {
      const p = v.play() as Promise<void> | undefined;
      if (p && p.then)
        p.then(() => {
          try {
            v.pause();
          } catch {
            /* noop */
          }
        }).catch(() => {
          /* noop */
        });
    } catch {
      /* noop */
    }
  }
  function onFirstGesture() {
    if (userReady) return;
    userReady = true;
    SEGMENTS.forEach((s) => primeVideo(s.video));
  }
  window.addEventListener("pointerdown", onFirstGesture, { once: true, passive: true });
  window.addEventListener("touchstart", onFirstGesture, { once: true, passive: true });

  seedParticles(particles, reduce || coarse);
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(read);
    }
  };
  function onResize() {
    if (coarse && window.innerWidth === laidOutW) return;
    layout();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", layout);
  window.addEventListener("load", layout);

  layout();
  requestAnimationFrame(raf);

  return {
    destroy() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", layout);
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("touchstart", onFirstGesture);
      // release blob URLs
      SEGMENTS.forEach((s) => {
        if (s.video && s.video.src && s.video.src.startsWith("blob:"))
          URL.revokeObjectURL(s.video.src);
      });
      container.innerHTML = "";
      container.classList.remove("sw-root");
    },
  };
}
