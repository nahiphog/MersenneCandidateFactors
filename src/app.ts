import {
  CACHED_FEED_ITEMS,
  FEED_SOURCES,
  GLOSSARY,
  KNOWN_PRIME_MAP,
  LOG10_2,
  PIPELINE_MAP,
  PIPELINE_ROWS,
  QUIZ_QUESTIONS,
  SMALLEST_DIVISORS,
  SNAPSHOT_DATE,
  TIMELINE_ITEMS,
  isProvenStrictlyCompositeStatus,
} from "./data";
import { attr, closestFromEvent, el, inputEl, optionalEl } from "./dom";
import type {
  AppState,
  FeedTag,
  LabId,
  LlResult,
  PipelineRow,
  PipelineStage,
  ThemeName,
} from "./types";
import {
  runGerbiczTask,
  runIsPrimeTask,
  runLucasLehmerTask,
  runPollardTask,
  runPrpTask,
  runTrialFactoringTask,
} from "./worker-client";
import "./styles.css";

/* MERSENNE WATCH — Core State, Theme, Feed, Pipeline & Candidate Inspector */

const STORAGE_KEY = "mersenne_watch_state_v1";
const defaultState: AppState = {
  theme: null, // null = dark default (respects light system pref only if user hasn't toggled, or dark default per spec)
  lastExponent: 11,
  feedTag: "ALL",
  pipelineStage: "ALL",
  pipelineSort: { key: "p", dir: -1 },
  pipelineCompositeOnly: false,
  smallestCompositeOnly: false,
  activeLab: "tf",
  quizAnswers: {},
  collapsed: {}
};

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return structuredClone(defaultState);
    return Object.assign(structuredClone(defaultState), parsed as Partial<AppState>);
  } catch {
    return structuredClone(defaultState);
  }
}

let appState = loadState();
function saveState(): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch {}
}

// --- Formatting & Number Theory Helpers (main thread light helpers) ---
function fmtInt(n: number | string): string { return Number(n).toLocaleString("en-US"); }
function mersenneDigits(p: number): number { return Math.floor(p * LOG10_2) + 1; }
function words64(p: number): number { return Math.ceil(p / 64); }
function escapeHtml(s: string | number): string {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function smallFactorOfInt(n: number): number | null {
  if (n < 2) return null;
  if (n % 2 === 0) return n === 2 ? null : 2;
  if (n % 3 === 0) return n === 3 ? null : 3;
  const limit = Math.min(Math.floor(Math.sqrt(n)), 200000);
  for (let i = 5; i <= limit; i += 6) {
    if (n % i === 0) return i;
    if (n % (i + 2) === 0) return i + 2;
  }
  return null;
}

// --- Theme, Timestamp, Reduced Motion, Collapsible Panels ---
function applyTheme(theme: ThemeName | null): void {
  // Spec: Dark mode by default with a light toggle; system-preference aware if explicitly chosen or on change
  const t: ThemeName = theme || "dark";
  document.documentElement.setAttribute("data-theme", t);
  const icon = el("theme-icon");
  const label = el("theme-label");
  if (t === "dark") { icon.innerHTML = "&#9728;"; label.textContent = "Light"; }
  else { icon.innerHTML = "&#9790;"; label.textContent = "Dark"; }
}

function updateDataAsOf(): void {
  const now = new Date();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
  const formatted = now.toLocaleString("en-GB", {
    year: "numeric", month: "short", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  });
  el("data-as-of").textContent = `Data as of: ${formatted} (${tz})`;
}

function initReducedMotion(): void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const update = () => {
    const pill = el("motion-pill");
    pill.hidden = !mq.matches;
  };
  update();
  if (mq.addEventListener) mq.addEventListener("change", update);
}

function initCollapsibles(): void {
  document.querySelectorAll("[data-collapse]").forEach(btn => {
    const targetId = attr(btn, "data-collapse");
    const target = el(targetId);
    if (appState.collapsed[targetId]) {
      target.classList.add("collapsed");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "Expand";
    }
    btn.addEventListener("click", () => {
      const isCol = target.classList.toggle("collapsed");
      btn.setAttribute("aria-expanded", String(!isCol));
      btn.textContent = isCol ? "Expand" : "Collapse";
      appState.collapsed[targetId] = isCol;
      saveState();
    });
  });
}

// --- Inline Term Popover ---
function initTermPopover(): void {
  const pop = el("term-popover");
  const titleEl = el("tp-title");
  const bodyEl = el("tp-body");
  const closeBtn = el("tp-close");

  function closePop() { pop.classList.remove("open"); }
  closeBtn.addEventListener("click", closePop);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePop(); });
  document.addEventListener("click", e => {
    const trigger = closestFromEvent(e, ".term-def");
    if (trigger) {
      e.preventDefault();
      const key = trigger.getAttribute("data-term");
      if (!key) return;
      const entry = GLOSSARY[key];
      if (!entry) return;
      titleEl.textContent = entry.title;
      bodyEl.textContent = entry.body;
      pop.classList.add("open");
      const rect = trigger.getBoundingClientRect();
      const top = Math.min(window.innerHeight - 160, Math.max(12, rect.bottom + 8));
      const left = Math.min(window.innerWidth - 356, Math.max(12, rect.left));
      pop.style.top = top + "px";
      pop.style.left = left + "px";
      return;
    }
    if (!closestFromEvent(e, "#term-popover")) closePop();
  });
}

// --- SECTION 1: LIVE NEWS & SIGNAL FEED ---
interface FeedStatus { state: "cached" | "live" | "offline"; detail: string; }
const feedSourceStatus: Record<string, FeedStatus> = {};
for (const s of FEED_SOURCES) feedSourceStatus[s.id] = { state: "cached", detail: s.expectedCors };

async function probeFeeds(): Promise<void> {
  const netDot = el("net-dot");
  const netLabel = el("net-label");
  const badge = el("feed-mode-badge");
  const online = navigator.onLine !== false;

  if (!online) {
    netDot.classList.add("offline");
    netLabel.textContent = "Offline (cached mode)";
    badge.textContent = `◷ Cached, not live (offline — snapshot ${SNAPSHOT_DATE})`;
    for (const s of FEED_SOURCES) feedSourceStatus[s.id] = { state: "offline", detail: "Offline — showing cached snapshot" };
    renderCorsStrip();
    return;
  }

  let anyLive = false;
  await Promise.all(FEED_SOURCES.map(async (src) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    try {
      const res = await fetch(src.url, { mode: "cors", signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        anyLive = true;
        feedSourceStatus[src.id] = { state: "live", detail: `Live HTTP ${res.status}` };
      } else {
        feedSourceStatus[src.id] = { state: "cached", detail: `HTTP ${res.status} — cached` };
      }
    } catch {
      clearTimeout(timer);
      feedSourceStatus[src.id] = { state: "cached", detail: src.expectedCors };
    }
  }));

  if (anyLive) {
    netDot.classList.remove("offline");
    netLabel.textContent = "Online (partial live)";
    badge.textContent = `◷ Partial live + cached snapshot (${SNAPSHOT_DATE})`;
  } else {
    netDot.classList.add("offline");
    netLabel.textContent = navigator.onLine ? "Online (feeds CORS-blocked)" : "Offline (cached mode)";
    badge.textContent = `◷ Cached, not live (CORS-blocked / offline — snapshot ${SNAPSHOT_DATE})`;
  }
  renderCorsStrip();
}

function renderCorsStrip(): void {
  const strip = el("cors-strip");
  strip.innerHTML = FEED_SOURCES.map(src => {
    const st = feedSourceStatus[src.id] ?? { state: "cached" as const, detail: src.expectedCors };
    const cls = st.state === "live" ? "prov-local" : "prov-cached";
    const icon = st.state === "live" ? "●" : "◷";
    return `<span class="prov ${cls}" title="${escapeHtml(st.detail)}">${icon} ${escapeHtml(src.name)}: ${st.state === "live" ? "live" : "cached"}</span>`;
  }).join("");
}

function renderFeed(): void {
  const grid = el("feed-grid");
  const tag = appState.feedTag || "ALL";
  const items = tag === "ALL" ? CACHED_FEED_ITEMS : CACHED_FEED_ITEMS.filter(i => i.tag === tag);
  if (!items.length) {
    grid.innerHTML = `<div class="callout warn">No feed items match tag "${escapeHtml(tag)}". Click "All" to show all cached items.</div>`;
    return;
  }
  const tagClass = {
    "DISCOVERY": "b-prime",
    "RECORD": "b-prp",
    "FACTOR FOUND": "b-comp",
    "SOFTWARE RELEASE": "b-info",
    "PAPER": "b-info",
    "RUMOR": "b-nf"
  };
  grid.innerHTML = items.map(item => {
    const expBtns = (item.exponents || []).map(p =>
      `<button class="btn btn-sm" type="button" data-inspect="${p}">Inspect p=${fmtInt(p)}</button>`
    ).join(" ");
    return `<article class="feed-card">
      <div class="feed-meta">
        <span class="badge ${tagClass[item.tag] || "b-muted"}">${escapeHtml(item.tag)}</span>
        <strong>${escapeHtml(item.source)}</strong>
        <span>&bull; ${escapeHtml(item.date)}</span>
        <span class="prov prov-cached" style="margin-left:auto;">&#9719; cached</span>
      </div>
      <h3 class="feed-title">${escapeHtml(item.title)}</h3>
      <p class="feed-summary">${escapeHtml(item.summary)}</p>
      <div class="feed-foot">
        <div>${expBtns}</div>
        <a class="prov prov-src" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">&#8599; Source</a>
      </div>
    </article>`;
  }).join("");
}

// --- SECTION 2: CANDIDATE PIPELINE ---
interface PipelineViewRow extends PipelineRow {
  digits: number;
}

function pipelineSortValue(row: PipelineViewRow, key: string): string | number {
  switch (key) {
    case "p": return row.p;
    case "digits": return row.digits;
    case "stage": return row.stageLabel;
    case "bounds": return row.bounds;
    case "date": return row.date;
    case "hw": return row.hw;
    case "cost": return row.cost;
    case "status": return row.status;
    default: return row.p;
  }
}

function renderPipeline(): void {
  const tbody = el("pipeline-tbody");
  const stage = appState.pipelineStage || "ALL";
  const q = (inputEl("pipeline-search").value || "").trim().toLowerCase();
  let rows: PipelineViewRow[] = PIPELINE_ROWS.map(r => Object.assign({ digits: mersenneDigits(r.p) }, r));
  if (stage !== "ALL") rows = rows.filter(r => r.stage === stage);
  if (appState.pipelineCompositeOnly) {
    rows = rows.filter(r => isProvenStrictlyCompositeStatus(r.status));
  }
  if (q) {
    rows = rows.filter(r =>
      String(r.p).includes(q) ||
      r.stageLabel.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q) ||
      r.hw.toLowerCase().includes(q) ||
      (r.factor !== null && r.factor.includes(q))
    );
  }
  const { key, dir } = appState.pipelineSort;
  rows.sort((a, b) => {
    const va = pipelineSortValue(a, key);
    const vb = pipelineSortValue(b, key);
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
    return String(va).localeCompare(String(vb)) * dir;
  });

  el("pipeline-row-count").textContent = `${rows.length} of ${PIPELINE_ROWS.length} shown`;

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:18px;">No pipeline rows match the current filter.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r => `
    <tr data-row-p="${r.p}" tabindex="0" class="${r.p === appState.lastExponent ? "selected-row" : ""}">
      <td class="num"><strong>M<sub>${fmtInt(r.p)}</sub></strong></td>
      <td class="num">${fmtInt(r.digits)}</td>
      <td>${escapeHtml(r.stageLabel)}</td>
      <td class="mono" style="font-size:12px;">${escapeHtml(r.bounds)}</td>
      <td class="num" style="font-size:12px;">${escapeHtml(r.date)}</td>
      <td style="font-size:12.5px;">${escapeHtml(r.hw)}</td>
      <td class="num" style="font-size:12px;">${escapeHtml(r.cost)}</td>
      <td><span class="badge ${r.badge}">${escapeHtml(r.status)}</span></td>
    </tr>
  `).join("");
}

// --- SECTION 3: CANDIDATE INSPECTOR ---
async function inspectExponent(pRaw: string | number | null, scrollToInspector = false): Promise<void> {
  const p = Math.floor(Number(pRaw));
  const out = el("inspector-output");
  if (!Number.isFinite(p) || p < 2 || p > 10000000000) {
    out.innerHTML = `<div class="callout danger">Please enter an integer exponent p between 2 and 10,000,000,000.</div>`;
    return;
  }
  appState.lastExponent = p;
  saveState();
  inputEl("inspector-input").value = String(p);
  renderPipeline();

  if (scrollToInspector) {
    el("sec-inspector").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const digits = mersenneDigits(p);
  const w64 = words64(p);
  const mersenneCaUrl = `https://www.mersenne.ca/exponent/${p}`;
  const mersenneOrgUrl = `https://www.mersenne.org/M${p}`;

  // 1. Check immediately if p is composite!
  let pFactor = smallFactorOfInt(p);
  let pIsPrime = pFactor === null;
  if (pIsPrime && p > 200000) {
    const res = await runIsPrimeTask(p);
    pIsPrime = res.isPrime;
  }

  if (!pIsPrime) {
    const factorExplain = pFactor
      ? `<strong>${fmtInt(p)} = ${fmtInt(pFactor)} &times; ${fmtInt(p / pFactor)}</strong>, so M<sub>${fmtInt(pFactor)}</sub> = 2<sup>${fmtInt(pFactor)}</sup> &minus; 1 = <strong>${pFactor <= 50 ? fmtInt(Math.pow(2, pFactor) - 1) : "2^" + pFactor + "−1"}</strong> divides M<sub>${fmtInt(p)}</sub> algebraically.`
      : `<strong>${fmtInt(p)}</strong> is composite (failed deterministic Miller&ndash;Rabin primality test), so M<sub>${fmtInt(p)}</sub> is guaranteed composite.`;

    out.innerHTML = `
      <div class="callout danger" role="status">
        <span class="badge b-comp">COMPOSITE (STOPPED IMMEDIATELY)</span>
        <strong style="margin-left:8px;">M<sub>${fmtInt(p)}</sub> cannot be prime because exponent p = ${fmtInt(p)} is composite.</strong>
        <div style="margin-top:6px;">${factorExplain} <span class="prov prov-local">&#9881; computed locally</span></div>
      </div>
      <div class="inspector-grid">
        <div class="info-box"><h4>Decimal Digits <span class="prov prov-local">&#9881;</span></h4><div class="big-stat">${fmtInt(digits)}</div><div class="kpi-sub">&lfloor;p &middot; log<sub>10</sub>(2)&rfloor; + 1</div></div>
        <div class="info-box"><h4>64-Bit Words Needed <span class="prov prov-local">&#9881;</span></h4><div class="big-stat">${fmtInt(w64)}</div><div class="kpi-sub">&lceil;p / 64&rceil;</div></div>
        <div class="info-box"><h4>External Lookups</h4><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;"><a class="prov prov-src" href="${mersenneCaUrl}" target="_blank" rel="noopener">&#8599; mersenne.ca/exponent/${p}</a></div></div>
      </div>
    `;
    return;
  }

  // p is prime! Check known prime table, pipeline snapshot, or run local verification for small p
  const known = KNOWN_PRIME_MAP.get(p);
  const pipe = PIPELINE_MAP.get(p);

  let statusBadge = `<span class="badge b-muted">UNKNOWN LOCALLY (p PRIME)</span>`;
  let headline = `Exponent p = ${fmtInt(p)} is prime. M<sub>${fmtInt(p)}</sub> is a valid Mersenne candidate.`;
  let calloutClass = "";
  let stagesHtml = "";
  let factorHtml = `No factor cached locally. Check <a href="${mersenneCaUrl}" target="_blank" rel="noopener">mersenne.ca/exponent/${p}</a>.`;

  // Exact local verification for small prime p <= 127
  if (p === 2) {
    statusBadge = `<span class="badge b-prime">PROVEN PRIME</span>`;
    headline = `M<sub>2</sub> = 3 is the 1st Mersenne prime (special even-exponent case; LL does not apply to p = 2).`;
    calloutClass = "ok";
    factorHtml = "None &mdash; M<sub>2</sub> = 3 is prime.";
  } else if (p <= 127) {
    const [tfRes, llRes] = await Promise.all([
      runTrialFactoringTask(p, Math.min(20, p)),
      runLucasLehmerTask(p)
    ]);
    const mpVal = p <= 40 ? fmtInt(Number((1n << BigInt(p)) - 1n)) : `2^${p} &minus; 1 (${digits} digits)`;
    if (llRes.isPrime) {
      statusBadge = `<span class="badge b-prime">PROVEN PRIME</span>`;
      headline = `M<sub>${p}</sub> = ${mpVal} is a <strong>proven prime</strong> (Lucas&ndash;Lehmer reached s<sub>${p - 2}</sub> &equiv; 0 mod M<sub>${p}</sub>).`;
      calloutClass = "ok";
      factorHtml = `None &mdash; M<sub>${p}</sub> is proven prime. <span class="prov prov-local">&#9881; computed locally</span>`;
    } else {
      statusBadge = `<span class="badge b-comp">COMPOSITE</span>`;
      headline = `M<sub>${p}</sub> = ${mpVal} is <strong>composite</strong> (Lucas&ndash;Lehmer ended at s<sub>${p - 2}</sub> &equiv; ${llRes.finalResidue.length > 24 ? llRes.finalResidue.slice(0,20) + "…" : llRes.finalResidue} &ne; 0 mod M<sub>${p}</sub>).`;
      calloutClass = "danger";
      if (tfRes.factorFound) {
        const q = BigInt(tfRes.factorFound);
        const cofactor = ((1n << BigInt(p)) - 1n) / q;
        const cofStr = cofactor.toString();
        factorHtml = `<strong>Factor found: q = ${tfRes.factorFound}</strong> = 2 &middot; ${tfRes.factorK} &middot; ${p} + 1 (found by Trial Factoring in ${tfRes.ms} ms). ${cofStr.length <= 16 ? `M<sub>${p}</sub> = ${tfRes.factorFound} &times; ${cofStr}.` : ""} <span class="prov prov-local">&#9881; computed locally</span>`;
      } else {
        factorHtml = `No factor found below 2<sup>${Math.min(20, p)}</sup> by quick local TF, though LL proves M<sub>${p}</sub> composite. Try Pollard P&minus;1 or <a href="${mersenneCaUrl}" target="_blank" rel="noopener">mersenne.ca/exponent/${p}</a>.`;
      }
    }
    stagesHtml = `
      <ul style="margin:6px 0 0;padding-left:18px;font-size:13px;">
        <li><strong>Trial Factoring (to 2<sup>${Math.min(20,p)}</sup>):</strong> ${tfRes.factorFound ? `Factor <code>${tfRes.factorFound}</code> found (k=${tfRes.factorK})` : `no factor found (${tfRes.tested} candidates tested)`} in ${tfRes.ms} ms <span class="prov prov-local">&#9881;</span></li>
        <li><strong>Lucas&ndash;Lehmer (exact):</strong> s<sub>${p-2}</sub> &equiv; <code>${llRes.finalResidue.length > 28 ? llRes.finalResidue.slice(0,24) + "…" : llRes.finalResidue}</code> &rarr; <strong>${llRes.isPrime ? "proven prime" : "composite (not prime)"}</strong> in ${llRes.ms} ms <span class="prov prov-local">&#9881;</span></li>
      </ul>
    `;
  } else if (known) {
    statusBadge = `<span class="badge b-prime">PROVEN PRIME (#${known.rank})</span>`;
    calloutClass = "ok";
    headline = `M<sub>${fmtInt(p)}</sub> is the <strong>#${known.rank} known Mersenne prime</strong>, discovered <strong>${escapeHtml(known.date)}</strong> by <strong>${escapeHtml(known.finder)}</strong>.`;
    factorHtml = `None &mdash; M<sub>${fmtInt(p)}</sub> is a proven prime. <a class="prov prov-src" href="https://www.mersenne.org/primes/" target="_blank" rel="noopener">&#8599; mersenne.org/primes</a>`;
    stagesHtml = `
      <ul style="margin:6px 0 0;padding-left:18px;font-size:13px;">
        <li><strong>Discovery / Hardware:</strong> ${escapeHtml(known.hw)} <a class="prov prov-src" href="${p === 136279841 ? "https://www.mersenne.org/primes/?press=M136279841" : "https://www.mersenne.org/primes/"}" target="_blank" rel="noopener">&#8599; mersenne.org</a></li>
        ${p === 136279841 ? `<li><strong>Verification:</strong> PRP on NVIDIA A100 (11 Oct 2024) &rarr; exact Lucas&ndash;Lehmer proof on NVIDIA H100 (12 Oct 2024) &rarr; announced 21 Oct 2024. Currently provisional #52 (242,342 exponents below remain to be double-checked).</li>` : ""}
        ${p === 82589933 ? `<li><strong>Verification:</strong> Officially confirmed as the 51st Mersenne prime on 4 Sep 2026 after all exponents below 82,589,933 were verified.</li>` : ""}
      </ul>
    `;
  } else if (pipe) {
    statusBadge = `<span class="badge ${pipe.badge}">${escapeHtml(pipe.status)}</span>`;
    calloutClass = pipe.badge === "b-comp" ? "danger" : "warn";
    headline = `M<sub>${fmtInt(p)}</sub> appears in the 22 Dec 2026 PrimeNet snapshot at stage <strong>${escapeHtml(pipe.stageLabel)}</strong>.`;
    if (pipe.factor) {
      factorHtml = `<strong>Factor found: <code>${escapeHtml(pipe.factor)}</code></strong> via ${escapeHtml(pipe.stageLabel)} (${escapeHtml(pipe.bounds)}). <a class="prov prov-src" href="${pipe.sourceUrl}" target="_blank" rel="noopener">&#8599; PrimeNet</a>`;
    }
    stagesHtml = `
      <ul style="margin:6px 0 0;padding-left:18px;font-size:13px;">
        <li><strong>${escapeHtml(pipe.stageLabel)}:</strong> ${escapeHtml(pipe.bounds)} &mdash; ${escapeHtml(pipe.status)} (${escapeHtml(pipe.cost)}, logged ${escapeHtml(pipe.date)} UTC) <span class="prov prov-cached">&#9719; PrimeNet</span></li>
      </ul>
    `;
  } else {
    stagesHtml = `<p style="margin:6px 0 0;font-size:13px;color:var(--text-muted);">No local result cached for p = ${fmtInt(p)} (too large for instant browser verification). Inspect its status on <a href="${mersenneCaUrl}" target="_blank" rel="noopener">mersenne.ca</a> or <a href="${mersenneOrgUrl}" target="_blank" rel="noopener">mersenne.org</a>.</p>`;
  }

  // Honest runtime model (NEVER fabricate historical runtimes for known primes like M_136279841!)
  const fftN = estimateFftLength(p);
  const flopsPerSq = 5 * fftN * Math.log2(fftN);
  const totalFlops = flopsPerSq * p;
  const cpuDays = totalFlops / (80e9 * 86400);  // stated reference: 80 GFLOP/s effective FFT CPU
  const gpuDays = totalFlops / (1200e9 * 86400); // stated reference: 1200 GFLOP/s effective FFT GPU
  const fmtDur = (d: number): string => d < 1/1440 ? `${(d * 86400).toFixed(2)} s` : d < 1 ? `${(d * 24).toFixed(2)} hr` : `${d.toFixed(1)} days`;

  const runtimeHtml = (p === 136279841)
    ? `<div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">
        <strong>No single published runtime</strong> (Durant's cloud GPU supercomputer spanned 17 countries over ~1 year of searching; exact per-exponent wall-clock time was not published in the press release).
        <br><em>Model estimate</em> at stated throughput: ~<strong>${fmtDur(cpuDays)}</strong> @ 80 GFLOP/s CPU or ~<strong>${fmtDur(gpuDays)}</strong> @ 1,200 GFLOP/s GPU.
        <span class="prov prov-est">&#8776; model estimate</span>
      </div>`
    : `<div style="font-size:13px;line-height:1.5;">
        CPU (80 GFLOP/s FFT): <strong class="num">${fmtDur(cpuDays)}</strong><br>
        GPU (1,200 GFLOP/s FFT): <strong class="num">${fmtDur(gpuDays)}</strong>
        <div style="margin-top:4px;"><span class="prov prov-est">&#8776; model estimate</span></div>
      </div>`;

  out.innerHTML = `
    <div class="callout ${calloutClass}" role="status">
      ${statusBadge}
      <span style="margin-left:8px;">${headline}</span>
    </div>
    <div class="inspector-grid">
      <div class="info-box">
        <h4>Decimal Digits <span class="prov prov-local">&#9881; computed locally</span></h4>
        <div class="big-stat">${fmtInt(digits)}</div>
        <div class="kpi-sub">&lfloor;${fmtInt(p)} &middot; log<sub>10</sub>(2)&rfloor; + 1</div>
      </div>
      <div class="info-box">
        <h4>64-Bit Words Needed <span class="prov prov-local">&#9881; computed locally</span></h4>
        <div class="big-stat">${fmtInt(w64)}</div>
        <div class="kpi-sub">&lceil;${fmtInt(p)} / 64&rceil; (~ ${((w64 * 8) / 1048576).toFixed(2)} MB raw integer)</div>
      </div>
      <div class="info-box">
        <h4>Estimated PRP Runtime</h4>
        ${runtimeHtml}
      </div>
    </div>
    <div class="inspector-grid" style="grid-template-columns:1.2fr 1fr;">
      <div class="info-box">
        <h4>Completed Stages &amp; Results</h4>
        ${stagesHtml}
      </div>
      <div class="info-box">
        <h4>Known Factors &amp; Primary Links</h4>
        <div style="font-size:13px;line-height:1.5;">${factorHtml}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
          <a class="prov prov-src" href="${mersenneCaUrl}" target="_blank" rel="noopener">&#8599; mersenne.ca/exponent/${p}</a>
          <a class="prov prov-src" href="${mersenneOrgUrl}" target="_blank" rel="noopener">&#8599; mersenne.org/M${p}</a>
          ${p <= 127 && p >= 3 ? `<button class="btn btn-sm" type="button" id="insp-open-ll">Step in Lucas&ndash;Lehmer</button>` : ""}
          <button class="btn btn-sm" type="button" id="insp-open-tf">Run in TF Lab</button>
          <button class="btn btn-sm" type="button" id="insp-open-calc">Open in Cost Calc</button>
        </div>
      </div>
    </div>
  `;

  const openLL = optionalEl("insp-open-ll");
  if (openLL) openLL.addEventListener("click", () => {
    selectLab("ll");
    inputEl("ll-p").value = String(p);
    void loadLLSequence(p);
    el("sec-lab").scrollIntoView({ behavior: "smooth" });
  });
  const openTF = optionalEl("insp-open-tf");
  if (openTF) openTF.addEventListener("click", () => {
    selectLab("tf");
    inputEl("tf-p").value = String(p);
    el("sec-lab").scrollIntoView({ behavior: "smooth" });
  });
  const openCalc = optionalEl("insp-open-calc");
  if (openCalc) openCalc.addEventListener("click", () => {
    inputEl("calc-p").value = String(p);
    renderCostCalc();
    el("sec-calc").scrollIntoView({ behavior: "smooth" });
  });
}

function estimateFftLength(p: number): number {
  // IBDWT packs ~17-19 bits per IEEE-754 double (keeping max rounding error < 0.4)
  const bitsPerElement = p > 100000000 ? 16.5 : p > 10000000 ? 17.5 : 18.5;
  const raw = Math.max(64, Math.ceil(p / bitsPerElement));
  // Round up to next smooth power-of-2 or 3 * 2^k
  let k = 1;
  while (k < raw) k *= 2;
  const threeQuarter = (k * 3) / 4;
  return threeQuarter >= raw ? threeQuarter : k;
}


/* MERSENNE WATCH — Algorithm Labs (a-g), Cost Calculator, Timeline, Glossary, Quiz & Init */

// --- Lab Tab Switching ---
function isLabId(value: string): value is LabId {
  return value === "tf" || value === "pm1" || value === "ll" || value === "prp" || value === "mul" || value === "gerbicz" || value === "cert";
}

function selectLab(labId: string): void {
  if (!isLabId(labId)) return;
  appState.activeLab = labId;
  saveState();
  document.querySelectorAll(".tab-btn").forEach(btn => {
    const active = btn.getAttribute("data-lab") === labId;
    btn.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".lab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === "panel-" + labId);
  });
}

// --- (a) Trial Factoring Lab ---
function renderTfCostChart(activeBits: number): void {
  const pts = [];
  for (let b = 10; b <= 24; b += 2) pts.push({ b, ops: Math.pow(2, b - 10) });
  const maxOps = pts[pts.length - 1].ops;
  const W = 420, H = 140, pad = 28;
  const path = pts.map((pt, i) => {
    const x = pad + (i / (pts.length - 1)) * (W - 2 * pad);
    const y = H - pad - (Math.log2(pt.ops + 1) / Math.log2(maxOps + 1)) * (H - 2 * pad);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const bars = pts.map((pt, i) => {
    const x = pad + (i / (pts.length - 1)) * (W - 2 * pad);
    const h = (pt.ops / maxOps) * (H - 2 * pad);
    const active = Math.abs(pt.b - activeBits) <= 1;
    return `<rect x="${(x - 10).toFixed(1)}" y="${(H - pad - h).toFixed(1)}" width="20" height="${Math.max(3, h).toFixed(1)}" rx="3" fill="${active ? "var(--amber)" : "var(--accent)"}" opacity="${active ? "0.95" : "0.45"}" />
      <text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="var(--mono)">2^${pt.b}</text>`;
  }).join("");
  el("tf-chart").innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Exponential growth of Trial Factoring candidates from 2^10 to 2^24">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="var(--border-strong)" />
      ${bars}
      <text x="${W / 2}" y="14" text-anchor="middle" fill="var(--text-muted)" font-size="11">Relative candidates to test (doubles every +1 bit)</text>
    </svg>
  `;
}

async function handleRunTF(): Promise<void> {
  const p = Math.floor(Number(inputEl("tf-p").value));
  const bits = Math.floor(Number(inputEl("tf-bits").value));
  const statusEl = el("tf-status");
  const logEl = el("tf-log");
  if (!Number.isFinite(p) || p < 3) {
    statusEl.className = "callout danger";
    statusEl.textContent = "Enter an odd prime p ≥ 3.";
    return;
  }
  statusEl.className = "callout";
  statusEl.textContent = `Running Trial Factoring on M_${fmtInt(p)} up to 2^${bits} in Web Worker…`;
  const res = await runTrialFactoringTask(p, bits);
  if (res.factorFound) {
    statusEl.className = "callout danger";
    statusEl.innerHTML = `<span class="badge b-comp">FACTOR FOUND (COMPOSITE)</span> M<sub>${fmtInt(p)}</sub> is divisible by <strong>q = ${res.factorFound}</strong> (2 &middot; ${res.factorK} &middot; ${fmtInt(p)} + 1). Tested ${fmtInt(res.tested)} candidates, skipped ${fmtInt(res.skippedMod8)} via &plusmn;1 mod 8 filter in ${res.ms} ms. <span class="prov prov-local">&#9881; computed locally</span>`;
  } else {
    statusEl.className = "callout warn";
    statusEl.innerHTML = `<span class="badge b-nf">NO FACTOR FOUND</span> Tested ${fmtInt(res.tested)} candidates below 2<sup>${bits}</sup> (skipped ${fmtInt(res.skippedMod8)} via &plusmn;1 mod 8 filter) in ${res.ms} ms. <strong>This proves nothing about primality!</strong> <span class="prov prov-local">&#9881; computed locally</span>`;
  }
  logEl.textContent = res.logs.join("\n") || "(No candidates below bit limit for this p.)";
}

// --- (b) Pollard P-1 Lab ---
function dickmanRhoApprox(u: number): number {
  if (u <= 1) return 1;
  if (u <= 2) return 1 - Math.log(u);
  // Accurate smooth-number approximation for educational GIMPS tradeoff display
  return Math.pow(u, -u);
}

function updatePm1Probability(): void {
  const p = Math.max(5, Number(inputEl("pm1-p").value) || 67);
  const B1 = Number(inputEl("pm1-b1").value);
  const B2 = Number(inputEl("pm1-b2").value);
  el("pm1-b1-val").textContent = fmtInt(B1);
  el("pm1-b2-val").textContent = fmtInt(B2);
  // Model probability of finding a ~64-bit or ~80-bit unknown factor whose (q-1)/(2p) is (B1, B2)-smooth
  const targetBits = p <= 127 ? Math.max(16, Math.floor(p * 0.6)) : 78;
  const remainingLog = Math.max(1, targetBits * Math.log(2) - Math.log(2 * p));
  const u1 = remainingLog / Math.log(Math.max(3, B1));
  const pStage1 = Math.min(0.99, Math.max(0.0001, dickmanRhoApprox(u1)));
  // Stage 2 boosts smoothness probability by allowing 1 prime in (B1, B2]
  const s2Boost = B2 > B1 ? 1 + Math.log(Math.log(B2) / Math.log(Math.max(3, B1))) * 0.85 : 1;
  const pTotal = Math.min(0.99, pStage1 * Math.max(1, s2Boost));
  const estCost = (B1 * 1.44 + Math.max(0, B2 - B1) * 0.12).toFixed(0);

  el("pm1-prob-box").innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div>
        <div class="kpi-label">Stage 1 Smoothness Prob.</div>
        <div class="big-stat" style="color:var(--accent);">${(pStage1 * 100).toFixed(2)}%</div>
        <div class="kpi-sub">u = ${u1.toFixed(2)} (for ~${targetBits}-bit factor)</div>
      </div>
      <div>
        <div class="kpi-label">Stage 1 + 2 Combined</div>
        <div class="big-stat" style="color:var(--green);">${(pTotal * 100).toFixed(2)}%</div>
        <div class="kpi-sub">Relative cost units: ~${fmtInt(estCost)}</div>
      </div>
    </div>
    <p style="font-size:12.5px;color:var(--text-muted);margin:10px 0 0;">
      GIMPS chooses B1/B2 to maximize <em>(probability of eliminating M<sub>p</sub>) / (compute time)</em>. Raising B2 is cheap per extra prime because Stage 2 uses baby-step giant-step differences.
    </p>
  `;
}

async function handleRunPM1(): Promise<void> {
  const p = Math.floor(Number(inputEl("pm1-p").value));
  const B1 = Math.floor(Number(inputEl("pm1-b1").value));
  const B2 = Math.floor(Number(inputEl("pm1-b2").value));
  const statusEl = el("pm1-status");
  const logEl = el("pm1-log");
  if (p > 127) {
    if (!confirm(`p = ${p} is larger than 127 and may take several seconds in BigInt. Continue?`)) return;
  }
  statusEl.className = "callout";
  statusEl.textContent = `Running Pollard P−1 on M_${p} (B1=${B1}, B2=${B2}) in Web Worker…`;
  const res = await runPollardTask(p, B1, B2);
  if (res.factor) {
    statusEl.className = "callout danger";
    statusEl.innerHTML = `<span class="badge b-comp">FACTOR FOUND (COMPOSITE)</span> <strong>${res.factor}</strong> divides M<sub>${p}</sub> (found in ${res.stageFound}, ${res.ms} ms). <span class="prov prov-local">&#9881; computed locally</span>`;
  } else {
    statusEl.className = "callout warn";
    statusEl.innerHTML = `<span class="badge b-nf">NO FACTOR FOUND</span> ${res.trivial ? "Trivial gcd = M_p (lower B1 to split factors)." : `No smooth factor found for B1=${B1}, B2=${B2} (${res.ms} ms).`} <strong>This proves nothing about primality.</strong> <span class="prov prov-local">&#9881; computed locally</span>`;
  }
  logEl.textContent = res.logs.join("\n");
}

// --- (c) Lucas-Lehmer Stepper Lab ---
let llData: LlResult | null = null;
let llIndex = 0;
let llTimer: number | null = null;

function stopLLPlay(): void {
  if (llTimer) { clearInterval(llTimer); llTimer = null; }
  el("ll-play").textContent = "Play";
}

async function loadLLSequence(pRaw: string | number): Promise<void> {
  stopLLPlay();
  const p = Math.floor(Number(pRaw));
  const statusEl = el("ll-status");
  if (!Number.isFinite(p) || p < 3) {
    statusEl.className = "callout danger";
    statusEl.textContent = "Lucas–Lehmer requires an odd prime p ≥ 3 (p = 2 gives M_2 = 3 as a special case).";
    return;
  }
  const fac = smallFactorOfInt(p);
  if (fac !== null) {
    statusEl.className = "callout danger";
    statusEl.innerHTML = `<span class="badge b-comp">INVALID FOR LL</span> Exponent p = ${p} is composite (${fac} &times; ${p / fac}), so M<sub>${p}</sub> is composite without running LL.`;
    llData = null;
    return;
  }
  if (p > 127) {
    if (!confirm(`p = ${p} exceeds the interactive default (p ≤ 127). Continue computing the LL sequence?`)) return;
  }
  llData = await runLucasLehmerTask(p);
  llIndex = 0;
  renderLLState();
}

function renderLLState(): void {
  if (!llData) return;
  const maxK = llData.steps.length - 1;
  const cur = llData.steps[llIndex];
  if (!cur) return;
  const p = llData.p;
  el("ll-counter").textContent = `k = ${cur.k} / ${maxK}`;

  const statusEl = el("ll-status");
  if (llIndex < maxK) {
    statusEl.className = "callout";
    statusEl.innerHTML = `Stepping M<sub>${p}</sub> (p−2 = ${maxK} squarings): current residue <code>s<sub>${cur.k}</sub> = ${cur.s.length > 36 ? cur.s.slice(0, 18) + "…" + cur.s.slice(-14) : cur.s}</code> <span class="prov prov-local">&#9881; computed locally</span>`;
  } else if (llData.isPrime) {
    statusEl.className = "callout ok";
    statusEl.innerHTML = `<span class="badge b-prime">PROVEN PRIME</span> Reached <code>s<sub>${maxK}</sub> &equiv; 0 (mod M<sub>${p}</sub>)</code>! By the Lucas&ndash;Lehmer theorem, M<sub>${p}</sub> is deterministically <strong>proven prime</strong>. <span class="prov prov-local">&#9881; computed locally</span>`;
  } else {
    statusEl.className = "callout danger";
    statusEl.innerHTML = `<span class="badge b-comp">COMPOSITE (NOT PRIME)</span> Reached <code>s<sub>${maxK}</sub> &equiv; ${cur.s.length > 32 ? cur.s.slice(0, 16) + "…" + cur.s.slice(-12) : cur.s} &ne; 0 (mod M<sub>${p}</sub>)</code>. M<sub>${p}</sub> is <strong>composite</strong>. <span class="prov prov-local">&#9881; computed locally</span>`;
  }

  // Render SVG trajectory
  const W = 440, H = 135, pad = 22;
  const slice = llData.steps.slice(0, llIndex + 1);
  const pts = slice.map(st => {
    const x = pad + (maxK === 0 ? 0 : (st.k / maxK) * (W - 2 * pad));
    const y = H - pad - Math.max(0, Math.min(1, st.ratio)) * (H - 2 * pad);
    return { x, y, k: st.k, zero: st.s === "0" };
  });
  const poly = pts.map(pt => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  const color = llIndex === maxK ? (llData.isPrime ? "var(--green)" : "var(--red)") : "var(--accent)";
  el("ll-chart").innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lucas-Lehmer residue trajectory s_k / M_p">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="var(--border-strong)" stroke-dasharray="3 3" />
      <text x="${pad}" y="${H - 6}" fill="var(--text-muted)" font-size="10" font-family="var(--mono)">0 (prime target)</text>
      <text x="${W - pad}" y="${H - 6}" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="var(--mono)">k = ${maxK}</text>
      ${pts.length > 1 ? `<polyline fill="none" stroke="${color}" stroke-width="2.2" points="${poly}" />` : ""}
      ${pts.map(pt => `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${pt === last ? 4.5 : 2.5}" fill="${pt.zero ? "var(--green)" : color}" />`).join("")}
    </svg>
  `;

  // Log up to current step
  const logLines = slice.slice(-14).map(st => `s_${st.k} = ${st.s.length > 52 ? st.s.slice(0, 24) + "…" + st.s.slice(-20) : st.s}`);
  el("ll-log").textContent = logLines.join("\n");
}

// --- (d) PRP Lab ---
async function handleRunPRP(): Promise<void> {
  const p = Math.floor(Number(inputEl("prp-p").value));
  const statusEl = el("prp-status");
  const logEl = el("prp-log");
  if (!Number.isFinite(p) || p < 3 || smallFactorOfInt(p) !== null) {
    statusEl.className = "callout danger";
    statusEl.textContent = "Enter an odd prime exponent p ≥ 3.";
    return;
  }
  if (p > 127 && !confirm(`p = ${p} exceeds 127. Continue?`)) return;
  const res = await runPrpTask(p);
  if (res.passed) {
    statusEl.className = "callout ok";
    statusEl.innerHTML = `<span class="badge b-prp">PROBABLE PRIME</span> Base-3 Fermat PRP passed (<code>3<sup>2^${p}</sup> &equiv; 9 mod M<sub>${p}</sub></code> in ${res.ms} ms). <strong>Claim: "probable prime"</strong> &mdash; run exact Lucas&ndash;Lehmer to certify as proven prime. <span class="prov prov-local">&#9881; computed locally</span>`;
  } else {
    statusEl.className = "callout danger";
    statusEl.innerHTML = `<span class="badge b-comp">COMPOSITE</span> Base-3 Fermat PRP failed (residue &ne; 9 mod M<sub>${p}</sub> in ${res.ms} ms). M<sub>${p}</sub> is definitely composite. <span class="prov prov-local">&#9881; computed locally</span>`;
  }
  logEl.textContent = res.logs.join("\n");
}

// --- (e) Multiplication & IBDWT Lab ---
function renderMulLab(): void {
  const p = Number(inputEl("mul-p").value);
  el("mul-p-val").textContent = fmtInt(p);
  const words = words64(p);
  const fftN = estimateFftLength(p);
  const avgBits = (p / fftN).toFixed(2);
  const schoolOps = words * words;
  const karaOps = Math.pow(words, 1.58496);
  const fftOps = 5 * fftN * Math.log2(fftN);
  const ramMb = (fftN * 8 * 2) / 1048576; // 2 arrays of doubles

  el("mul-breakdown").innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:13px;">
      <div><strong>64-bit limbs:</strong> <span class="num">${fmtInt(words)}</span></div>
      <div><strong>IBDWT FFT length N:</strong> <span class="num">${fmtInt(fftN)}</span> (~ ${avgBits} bits/double)</div>
      <div><strong>Schoolbook ops/sq:</strong> <span class="num">${schoolOps.toExponential(2)}</span></div>
      <div><strong>IBDWT FFT FLOPs/sq:</strong> <span class="num">${fftOps.toExponential(2)}</span></div>
      <div><strong>Speedup over Schoolbook:</strong> <span class="num" style="color:var(--green);">${(schoolOps / fftOps).toExponential(1)}&times;</span></div>
      <div><strong>FFT Working Set (RAM):</strong> <span class="num">${ramMb.toFixed(1)} MB</span></div>
    </div>
  `;

  const bars = [
    { label: "Schoolbook O(n²)", logv: Math.log10(schoolOps), color: "var(--red)" },
    { label: "Karatsuba O(n^1.585)", logv: Math.log10(karaOps), color: "var(--amber)" },
    { label: "IBDWT FFT O(n log n)", logv: Math.log10(fftOps), color: "var(--green)" }
  ];
  const maxLog = Math.max(...bars.map(b => b.logv));
  el("mul-chart").innerHTML = `
    <svg viewBox="0 0 420 115" role="img" aria-label="Log10 operations per squaring comparison">
      ${bars.map((b, i) => {
        const y = 14 + i * 32;
        const w = Math.max(20, (b.logv / maxLog) * 240);
        return `<text x="6" y="${y + 14}" fill="var(--text-muted)" font-size="11">${b.label}</text>
          <rect x="145" y="${y + 2}" width="${w.toFixed(1)}" height="16" rx="4" fill="${b.color}" opacity="0.85" />
          <text x="${(152 + w).toFixed(1)}" y="${y + 14}" fill="var(--text)" font-size="11" font-family="var(--mono)">10^${b.logv.toFixed(1)}</text>`;
      }).join("")}
    </svg>
  `;
}

// --- (f) Gerbicz Simulator ---
async function handleGerbicz(withGlitch: boolean): Promise<void> {
  const p = Math.floor(Number(inputEl("gb-p").value));
  const errStep = withGlitch ? Math.floor(Number(inputEl("gb-err").value)) : -1;
  const statusEl = el("gb-status");
  const logEl = el("gb-log");
  if (p < 11 || p > 127) {
    statusEl.className = "callout danger";
    statusEl.textContent = "Pick a demo exponent p between 11 and 127.";
    return;
  }
  const res = await runGerbiczTask(p, errStep);
  if (withGlitch && res.caughtAt !== null) {
    statusEl.className = "callout ok";
    statusEl.innerHTML = `<span class="badge b-prime">GLITCH CAUGHT &amp; RECOVERED</span> Gerbicz caught the step-${errStep} bit-flip at block boundary k=${res.caughtAt}, rolled back, and finished with the exact result (<strong>${res.passedClean ? "probable prime" : "composite"}</strong>). Meanwhile, the unguarded run silently produced a corrupted residue! <span class="prov prov-local">&#9881; computed locally</span>`;
  } else if (withGlitch) {
    statusEl.className = "callout warn";
    statusEl.innerHTML = `Glitch injected at step ${errStep} (after final block boundary — in real GIMPS, the final residue is also checked at the end of the run).`;
  } else {
    statusEl.className = "callout ok";
    statusEl.innerHTML = `Clean run completed with all Gerbicz block checks passing (${res.ms} ms). Result: <strong>${res.passedClean ? "probable prime" : "composite"}</strong>. <span class="prov prov-local">&#9881; computed locally</span>`;
  }
  logEl.textContent = res.logs.join("\n");
}

// --- (g) Certification Proof Calculator ---
function renderCertCalc(): void {
  const p = Math.max(1000, Number(inputEl("cert-p").value) || 136279841);
  const s = Number(inputEl("cert-s").value);
  const checkpoints = Math.pow(2, s);
  el("cert-s-val").textContent = `s = ${s} (${checkpoints} checkpoints)`;
  const rawBytesPerResidue = Math.ceil(p / 8);
  const proofSizeMb = (rawBytesPerResidue * (s + 1)) / 1048576; // compressed proof tree stores ~s+1 residues!
  const verifyPct = (100 / checkpoints);
  el("cert-calc").innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;">
      <div><strong>Single residue size:</strong> <span class="num">${(rawBytesPerResidue / 1048576).toFixed(2)} MB</span></div>
      <div><strong>Proof file size (~s+1 residues):</strong> <span class="num" style="color:var(--accent);">${proofSizeMb.toFixed(1)} MB</span></div>
      <div><strong>Verifier squarings:</strong> <span class="num">${fmtInt(Math.ceil(p / checkpoints))}</span> (out of ${fmtInt(p)})</div>
      <div><strong>Verification overhead:</strong> <span class="num" style="color:var(--green);">${verifyPct.toFixed(2)}%</span> of original PRP runtime</div>
    </div>
    <p style="font-size:12px;color:var(--text-muted);margin:8px 0 0;">
      <span class="prov prov-local">&#9881; computed locally</span> &mdash; That is why GIMPS certified M<sub>169,208,971</sub> in just 5.14 GHz-days instead of re-running a 658+ GHz-day PRP!
    </p>
  `;
}

// --- SECTION 5: COST & COMPLEXITY CALCULATOR ---
function renderCostCalc(): void {
  const p = Math.max(3, Math.floor(Number(inputEl("calc-p").value) || 136279841));
  const gflops = Number(inputEl("calc-gflops").value);
  const watts = Math.max(1, Number(inputEl("calc-watts").value) || 350);
  const rate = Math.max(0.01, Number(inputEl("calc-rate").value) || 0.12);
  el("calc-gflops-val").textContent = `${fmtInt(gflops)} GFLOP/s effective FFT`;

  const digits = mersenneDigits(p);
  const fftN = estimateFftLength(p);
  const memMb = (fftN * 8 * 2) / 1048576;
  const asymp = p * Math.log2(p) * Math.log2(Math.max(4, Math.log2(p)));
  const totalFlops = 5 * fftN * Math.log2(fftN) * p;
  const seconds = totalFlops / (gflops * 1e9);
  const days = seconds / 86400;
  const kwh = (watts / 1000) * (seconds / 3600);
  const costUsd = kwh * rate;

  // Real-world comparison: naive trial division up to sqrt(M_p) vs age of universe (~4.35e17 s)
  const log10NaiveSec = (p / 2) * LOG10_2 - 12; // at 10^12 divisions/sec
  const log10Universe = Math.log10(4.35e17);
  const realTerms = days < 0.01
    ? `${(seconds).toFixed(2)} seconds &approx; $${costUsd.toFixed(4)} electricity at $${rate.toFixed(2)}/kWh`
    : `${days.toFixed(2)} GPU/CPU-days &approx; ${kwh.toFixed(1)} kWh &approx; $${costUsd.toFixed(2)} electricity at $${rate.toFixed(2)}/kWh`;
  const naiveCompare = log10NaiveSec > log10Universe + 2
    ? `Naive trial division to &radic;M<sub>p</sub> would take ~10<sup>${Math.round(log10NaiveSec - log10Universe).toLocaleString()}</sup> &times; the age of the universe!`
    : `Small enough for local factoring.`;

  el("calc-output").innerHTML = `
    <div class="info-box"><h4>Bit Length &amp; Digits <span class="prov prov-local">&#9881;</span></h4><div class="big-stat">${fmtInt(p)} bits</div><div class="kpi-sub">${fmtInt(digits)} decimal digits</div></div>
    <div class="info-box"><h4>IBDWT FFT Size &amp; RAM <span class="prov prov-local">&#9881;</span></h4><div class="big-stat">N = ${fmtInt(fftN)}</div><div class="kpi-sub">~${memMb.toFixed(1)} MB active FFT arrays</div></div>
    <div class="info-box"><h4>Operations O(p log p log log p) <span class="prov prov-local">&#9881;</span></h4><div class="big-stat">${totalFlops.toExponential(2)} FLOPs</div><div class="kpi-sub">Asymptotic scale: ${asymp.toExponential(2)}</div></div>
    <div class="info-box"><h4>Estimated Wall-Clock &amp; Energy <span class="prov prov-est">&#8776;</span></h4><div class="big-stat" style="color:var(--accent);">${days < 1/24 ? (seconds/60).toFixed(1) + " min" : days < 1 ? (days*24).toFixed(1) + " hr" : days.toFixed(1) + " days"}</div><div class="kpi-sub">${realTerms}</div></div>
    <div class="info-box" style="grid-column:1 / -1;"><h4>In Real Terms</h4><div style="font-size:13.5px;">${realTerms}.<br><span style="color:var(--text-muted);">${naiveCompare}</span></div></div>
  `;
}

// --- SECTION 6: HISTORY TIMELINE ---
function renderTimeline(era = "ALL"): void {
  const track = el("timeline-track");
  const items = TIMELINE_ITEMS.filter(item => {
    if (era === "ALL") return true;
    if (era === "REFUTED") return item.refuted;
    return item.era === era;
  });
  track.innerHTML = items.map(item => `
    <article class="tl-card ${item.refuted ? "refuted" : ""}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span class="tl-year">${escapeHtml(item.year)}</span>
        ${item.refuted ? `<span class="badge b-comp">REFUTED</span>` : `<span class="badge b-muted">${escapeHtml(item.era)}</span>`}
      </div>
      <h3 style="margin:0;font-size:14px;line-height:1.35;">${escapeHtml(item.title)}</h3>
      <p style="margin:0;font-size:12.5px;color:var(--text-muted);line-height:1.45;">${escapeHtml(item.body)}</p>
      ${item.refuteNote ? `<div style="font-size:12px;color:var(--red);font-weight:600;">${escapeHtml(item.refuteNote)}</div>` : ""}
      ${item.p ? `<div style="margin-top:auto;padding-top:6px;"><button class="btn btn-sm" type="button" data-inspect="${item.p}">Inspect M<sub>${fmtInt(item.p)}</sub></button></div>` : ""}
    </article>
  `).join("");
}

// --- SECTION 7: GLOSSARY ---
function renderGlossary(query = ""): void {
  const q = query.trim().toLowerCase();
  const entries = Object.entries(GLOSSARY).filter(([k, v]) =>
    !q || v.title.toLowerCase().includes(q) || v.body.toLowerCase().includes(q)
  );
  el("glossary-grid").innerHTML = entries.map(([, v]) => `
    <div class="info-box">
      <h4 style="color:var(--accent);text-transform:none;font-size:14px;">${escapeHtml(v.title)}</h4>
      <p style="margin:0;font-size:13px;color:var(--text-muted);line-height:1.5;">${escapeHtml(v.body)}</p>
    </div>
  `).join("") || `<div class="callout warn">No glossary terms match "${escapeHtml(query)}".</div>`;
}

// --- SECTION 8: QUIZ MODE ---
function renderSmallestDivisors(): void {
  const tbody = el("smallest-tbody");
  const rows = appState.smallestCompositeOnly
    ? SMALLEST_DIVISORS.filter((row) => row.kind === "composite")
    : SMALLEST_DIVISORS;
  el("smallest-row-count").textContent = `${rows.length} of ${SMALLEST_DIVISORS.length} shown`;
  tbody.innerHTML = rows.map((row) => {
    const badge = row.kind === "prime"
      ? `<span class="badge b-prime">prime</span>`
      : `<span class="badge b-muted">composite</span>`;
    return `<tr data-kind="${row.kind}"><td class="num">${row.n}</td><td class="num">${row.p}</td><td class="sd-div">${row.divisor}</td><td>${badge}</td></tr>`;
  }).join("");
}

function renderQuiz(): void {
  const wrap = el("quiz-container");
  let correctCount = 0;
  let answeredCount = 0;
  QUIZ_QUESTIONS.forEach((item, idx) => {
    const pick = appState.quizAnswers[idx];
    if (pick !== undefined) {
      answeredCount++;
      if (pick === item.ans) correctCount++;
    }
  });
  el("quiz-score-pill").textContent = `Score: ${correctCount} / ${QUIZ_QUESTIONS.length} (${answeredCount} answered)`;

  wrap.innerHTML = QUIZ_QUESTIONS.map((item, idx) => {
    const pick = appState.quizAnswers[idx];
    const answered = pick !== undefined;
    const isCorrect = pick === item.ans;
    return `
      <div class="quiz-q" style="margin-bottom:12px;">
        <div style="font-weight:700;font-size:14.5px;">Q${idx + 1}. ${escapeHtml(item.q)}</div>
        <div class="quiz-opts" role="group" aria-label="Options for question ${idx + 1}">
          ${item.opts.map((opt, oi) => {
            let cls = "";
            if (answered) {
              if (oi === item.ans) cls = "correct";
              else if (oi === pick) cls = "wrong";
            }
            return `<button class="quiz-opt ${cls}" type="button" data-quiz-q="${idx}" data-quiz-opt="${oi}" ${answered ? "disabled" : ""}>${escapeHtml(opt)}</button>`;
          }).join("")}
        </div>
        ${answered ? `
          <div class="callout ${isCorrect ? "ok" : "danger"}" style="margin-top:10px;margin-bottom:0;">
            <strong>${isCorrect ? "Correct!" : "Not quite — let's re-explain:"}</strong> ${escapeHtml(item.explain)}
            ${!isCorrect ? `<div style="margin-top:5px;"><em>Why this trips people up:</em> ${escapeHtml(item.wrongExplain)}</div>` : ""}
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
}

// --- GLOBAL EVENT DELEGATION & BOOTSTRAP ---
function initApp(): void {
  applyTheme(appState.theme || "dark");
  updateDataAsOf();
  initReducedMotion();
  initCollapsibles();
  initTermPopover();

  // Theme toggle
  el("theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    appState.theme = next;
    saveState();
    applyTheme(next);
  });

  // Global deep-link inspector buttons
  document.addEventListener("click", (e) => {
    const btn = closestFromEvent(e, "[data-inspect]");
    if (btn) {
      inspectExponent(btn.getAttribute("data-inspect"), true);
    }
  });

  // Feed controls
  el("feed-refresh-btn").addEventListener("click", () => {
    updateDataAsOf();
    probeFeeds();
  });
  document.querySelectorAll("[data-feed-tag]").forEach(btn => {
    if (btn.getAttribute("data-feed-tag") === appState.feedTag) btn.classList.add("active");
    else btn.classList.remove("active");
    btn.addEventListener("click", () => {
      const tag = btn.getAttribute("data-feed-tag");
      if (tag === "ALL" || tag === "DISCOVERY" || tag === "RECORD" || tag === "FACTOR FOUND" || tag === "SOFTWARE RELEASE" || tag === "PAPER" || tag === "RUMOR") {
        appState.feedTag = tag;
      }
      saveState();
      document.querySelectorAll("[data-feed-tag]").forEach(b => b.classList.toggle("active", b === btn));
      renderFeed();
    });
  });

  // Pipeline controls
  document.querySelectorAll("[data-stage]").forEach(btn => {
    if (btn.getAttribute("data-stage") === appState.pipelineStage) btn.classList.add("active");
    else btn.classList.remove("active");
    btn.addEventListener("click", () => {
      const stage = btn.getAttribute("data-stage");
      if (stage === "ALL" || stage === "TF" || stage === "PM1" || stage === "PRP" || stage === "CERT") {
        appState.pipelineStage = stage;
      }
      saveState();
      document.querySelectorAll("[data-stage]").forEach(b => b.classList.toggle("active", b === btn));
      renderPipeline();
    });
  });
  el("pipeline-search").addEventListener("input", renderPipeline);
  const pipelineComposite = inputEl("pipeline-composite-only");
  pipelineComposite.checked = appState.pipelineCompositeOnly;
  pipelineComposite.addEventListener("change", () => {
    appState.pipelineCompositeOnly = pipelineComposite.checked;
    saveState();
    renderPipeline();
  });
  const smallestComposite = inputEl("smallest-composite-only");
  smallestComposite.checked = appState.smallestCompositeOnly;
  smallestComposite.addEventListener("change", () => {
    appState.smallestCompositeOnly = smallestComposite.checked;
    saveState();
    renderSmallestDivisors();
  });
  document.querySelectorAll("#pipeline-table th[data-sort]").forEach(th => {
    const doSort = () => {
      const key = th.getAttribute("data-sort");
      if (!key) return;
      if (appState.pipelineSort.key === key) appState.pipelineSort.dir = appState.pipelineSort.dir === 1 ? -1 : 1;
      else appState.pipelineSort = { key, dir: -1 };
      saveState();
      renderPipeline();
    };
    th.addEventListener("click", doSort);
    th.addEventListener("keydown", (e: Event) => {
      if (!(e instanceof KeyboardEvent)) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); doSort(); }
    });
  });
  el("pipeline-tbody").addEventListener("click", e => {
    const tr = closestFromEvent(e, "tr[data-row-p]");
    if (tr) inspectExponent(tr.getAttribute("data-row-p"), true);
  });
  el("pipeline-tbody").addEventListener("keydown", (e: Event) => {
    if (!(e instanceof KeyboardEvent)) return;
    if (e.key === "Enter" || e.key === " ") {
      const tr = closestFromEvent(e, "tr[data-row-p]");
      if (tr) { e.preventDefault(); inspectExponent(tr.getAttribute("data-row-p"), true); }
    }
  });

  // Inspector form
  el("inspector-form").addEventListener("submit", (e) => {
    e.preventDefault();
    inspectExponent(inputEl("inspector-input").value, false);
  });

  // Lab tabs (click + arrow key navigation)
  const tabBtns = [...document.querySelectorAll(".tab-btn")].filter((btn): btn is HTMLElement => btn instanceof HTMLElement);
  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const lab = btn.getAttribute("data-lab");
      if (lab) selectLab(lab);
    });
    btn.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const n = tabBtns[(idx + 1) % tabBtns.length];
        if (!n) return;
        n.focus();
        const lab = n.getAttribute("data-lab");
        if (lab) selectLab(lab);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
        if (!prev) return;
        prev.focus();
        const lab = prev.getAttribute("data-lab");
        if (lab) selectLab(lab);
      }
    });
  });
  selectLab(appState.activeLab || "tf");

  // (a) TF controls
  const tfBits = inputEl("tf-bits");
  const syncTfBits = () => {
    const b = Number(tfBits.value);
    el("tf-bits-val").textContent = `${b} bits (q < ${fmtInt(Math.pow(2, b))})`;
    renderTfCostChart(b);
  };
  tfBits.addEventListener("input", syncTfBits);
  el("tf-run").addEventListener("click", handleRunTF);
  syncTfBits();

  // (b) P-1 controls
  el("pm1-b1").addEventListener("input", updatePm1Probability);
  el("pm1-b2").addEventListener("input", updatePm1Probability);
  el("pm1-p").addEventListener("input", updatePm1Probability);
  el("pm1-run").addEventListener("click", handleRunPM1);
  document.querySelectorAll("[data-pm1-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-pm1-preset");
      if (!preset) return;
      inputEl("pm1-p").value = preset;
      updatePm1Probability();
      handleRunPM1();
    });
  });
  updatePm1Probability();

  // (c) LL controls
  document.querySelectorAll("[data-ll-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-ll-preset");
      if (!p) return;
      inputEl("ll-p").value = p;
      void loadLLSequence(p);
    });
  });
  el("ll-p").addEventListener("change", (e) => loadLLSequence((e.target as HTMLInputElement).value));
  el("ll-step").addEventListener("click", () => {
    if (!llData) return;
    stopLLPlay();
    if (llIndex < llData.steps.length - 1) { llIndex++; renderLLState(); }
  });
  el("ll-ff").addEventListener("click", () => {
    if (!llData) return;
    stopLLPlay();
    llIndex = llData.steps.length - 1;
    renderLLState();
  });
  el("ll-reset").addEventListener("click", () => {
    if (!llData) return;
    stopLLPlay();
    llIndex = 0;
    renderLLState();
  });
  el("ll-play").addEventListener("click", () => {
    if (!llData) return;
    if (llTimer) { stopLLPlay(); return; }
    if (llIndex >= llData.steps.length - 1) llIndex = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Respect prefers-reduced-motion: jump cleanly instead of rapid animation
      llIndex = llData.steps.length - 1;
      renderLLState();
      return;
    }
    el("ll-play").textContent = "Pause";
    llTimer = window.setInterval(() => {
      if (!llData) { stopLLPlay(); return; }
      if (llIndex < llData.steps.length - 1) { llIndex++; renderLLState(); }
      else stopLLPlay();
    }, 320);
  });
  loadLLSequence(7);

  // (d) PRP controls
  el("prp-run").addEventListener("click", handleRunPRP);
  document.querySelectorAll("[data-prp-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-prp-preset");
      if (!preset) return;
      inputEl("prp-p").value = preset;
      handleRunPRP();
    });
  });

  // (e) Mul controls
  el("mul-p").addEventListener("input", renderMulLab);
  renderMulLab();

  // (f) Gerbicz controls
  el("gb-run").addEventListener("click", () => handleGerbicz(true));
  el("gb-clean").addEventListener("click", () => handleGerbicz(false));

  // (g) Certification controls
  el("cert-p").addEventListener("input", renderCertCalc);
  el("cert-s").addEventListener("input", renderCertCalc);
  renderCertCalc();

  // Cost calculator controls
  ["calc-p", "calc-gflops", "calc-watts", "calc-rate"].forEach(id => {
    inputEl(id).addEventListener("input", renderCostCalc);
  });
  document.querySelectorAll("[data-calc-p]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-calc-p");
      if (!preset) return;
      inputEl("calc-p").value = preset;
      renderCostCalc();
    });
  });
  renderCostCalc();

  // Timeline controls
  document.querySelectorAll("[data-era]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-era]").forEach(b => b.classList.toggle("active", b === btn));
      renderTimeline(btn.getAttribute("data-era") ?? "ALL");
    });
  });
  renderTimeline("ALL");

  // Glossary
  el("glossary-search").addEventListener("input", e => renderGlossary((e.target as HTMLInputElement).value));
  renderGlossary("");

  // Quiz
  el("quiz-container").addEventListener("click", e => {
    const btn = closestFromEvent(e, "[data-quiz-q]");
    if (!btn) return;
    const qi = Number(btn.getAttribute("data-quiz-q"));
    const oi = Number(btn.getAttribute("data-quiz-opt"));
    appState.quizAnswers[qi] = oi;
    saveState();
    renderQuiz();
  });
  el("quiz-reset").addEventListener("click", () => {
    appState.quizAnswers = {};
    saveState();
    renderQuiz();
  });
  renderQuiz();

  // Initial renders & network probe
  renderCorsStrip();
  renderFeed();
  renderPipeline();
  renderSmallestDivisors();
  inspectExponent(appState.lastExponent || 11, false);
  probeFeeds();
  window.addEventListener("online", probeFeeds);
  window.addEventListener("offline", probeFeeds);
}

document.addEventListener("DOMContentLoaded", initApp);
