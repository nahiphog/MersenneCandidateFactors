# MERSENNE WATCH — README

**File:** `/workspace/mersenne-watch/mersenne-watch.html`
**Snapshot Date:** 22 Dec 2026
**Architecture:** Single self-contained HTML file (inline CSS & vanilla JS, zero external dependencies, zero build step, offline-capable). Heavy BigInt arithmetic (with Montgomery reduction) runs inside an inline `Blob` Web Worker so the UI stays responsive.

---

## 1. Data Sources & CORS Status (verified 22 Dec 2026)

When opened directly in a browser (`file://` or static HTTP), `mersenne-watch.html` attempts live `fetch(..., { mode: "cors" })` probes with a 3.5-second timeout and degrades gracefully to its verified 22 Dec 2026 cached snapshot with **"Cached, not live"** badges whenever a source blocks cross-origin browser requests or the device is offline.

| Source | Endpoint | HTTP Status (server-side) | Browser CORS Status (`Access-Control-Allow-Origin`) | Behaviour in Dashboard |
| :--- | :--- | :--- | :--- | :--- |
| **GIMPS / mersenne.org** | `https://www.mersenne.org/`, `/primes/`, `/report_recent_results/`, `/report_milestones/` | `200 OK` | **None** (blocked by browser CORS) | Cached snapshot + direct source links |
| **Mersenne Forum** | `https://www.mersenneforum.org/` | `403 Forbidden` | **Blocked** | Cached snapshot + direct forum link |
| **mersenne.ca** | `https://www.mersenne.ca/`, `/exponent/<p>` | `418` (bot filter) | **Blocked** | Cached snapshot + working `/exponent/<p>` links |
| **PrimeGrid** | `https://www.primegrid.com/` | `200 OK` | **None** (blocked by browser CORS) | Cached snapshot + direct link |
| **arXiv (math.NT)** | `https://export.arxiv.org/api/query?...` | `429 Too Many Requests` (rate-limited) | Rate-limited / variable | Cached snapshot of verified 2026 preprints + links |
| **EFF Cooperative Computing Awards** | `https://www.eff.org/awards/coop` | `200 OK` | **None** (blocked by browser CORS) | Cached status ($150k / $250k unclaimed) + direct link |

---

## 2. How to Swap in a CORS Proxy (Optional Live Mode)

If you want the dashboard to pull live HTML/XML from CORS-blocked sources, host a tiny reverse proxy (e.g., Cloudflare Worker, Nginx, or local Node proxy) that adds `Access-Control-Allow-Origin: *` to allowed upstream hosts:

### Example: Minimal Local Node Proxy (`proxy.mjs`)
```js
import http from "node:http";

const ALLOWED = new Set(["www.mersenne.org", "www.primegrid.com", "www.eff.org", "export.arxiv.org"]);

http.createServer(async (req, res) => {
  const target = new URL(req.url.slice(1)); // e.g. http://localhost:8787/https://www.mersenne.org/
  if (!ALLOWED.has(target.hostname)) { res.writeHead(403); return res.end("Forbidden host"); }
  const upstream = await fetch(target, { headers: { "User-Agent": "MersenneWatch/1.0" } });
  const body = await upstream.text();
  res.writeHead(upstream.status, {
    "Content-Type": upstream.headers.get("content-type") || "text/plain",
    "Access-Control-Allow-Origin": "*"
  });
  res.end(body);
}).listen(8787, () => console.log("Proxy listening on http://localhost:8787"));
```

Then, inside `mersenne-watch.html`, prepend `http://localhost:8787/` to the URLs in `FEED_SOURCES` (or wrap `src.url` inside `probeFeeds()`).

---

## 3. Known Limitations

1. **Browser BigInt vs. Native IBDWT FFT:** The interactive Algorithm Lab uses exact `BigInt` arithmetic with Montgomery reduction inside a Web Worker. This is exact and instantaneous for educational exponents (`p <= 127`), and warns before running larger exponents. Testing frontier exponents (`p ~ 10^8`) requires native floating-point IBDWT software (Prime95, PRPLL, GpuOwl) on dedicated CPUs/GPUs.
2. **Cached Feed & Pipeline Snapshot:** Because none of the six primary sources send permissive browser CORS headers (or they enforce rate/bot limits), the feed and pipeline display the verified **22 Dec 2026** snapshot unless routed through a proxy.
3. **Runtime Estimates:** The Cost & Complexity Calculator and Candidate Inspector provide transparent *model estimates* parameterized by stated effective FFT throughput (GFLOP/s), clearly badged `≈ model estimate`. Actual wall-clock times depend on FFT length, memory bandwidth, and specific hardware. Historical runtimes that were not published (such as a single wall-clock time for `M_136,279,841`) are explicitly not fabricated.
4. **Pollard P−1 Probability Model:** Uses a Dickman-style smoothness approximation (`ρ(u)`) to illustrate GIMPS's B1/B2 cost-benefit tradeoff rather than exact numerical integration of the Dickman–de Bruijn function.
5. **Acceptance Test Note on `p = 11`:** `M_11 = 2047 = 23 × 89` is composite, so the Lucas–Lehmer test correctly terminates at `s_9 ≡ 1736 (mod 2047)` and reports **composite (not prime)**, while Trial Factoring catches `q = 23 = 2·1·11 + 1`. Use `p = 7` (`M_7 = 127`, `s_5 ≡ 0`) to see the Lucas–Lehmer residue collapse to 0 for a proven prime.
