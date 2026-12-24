# Mersenne primes: discussion log

Conversation between Goh Han and the "Mersenne primes" assistant in the Grok Bot app, 22–25 December 2026 (UTC+8). It covers building the MERSENNE WATCH dashboard and the later discussion of divisors of Mersenne candidates. Progress notes and acknowledgements are kept so the record follows the chat. Attachments are named where they were sent.

Times are shown where the app recorded them on the user's message.

**Mersenne primes:**

Hello, Goh Han! Going by my name, I'm guessing Mersenne primes are what you have in mind. What would you like to do with them? I could search for new ones, test whether a given one is prime, look into the maths behind them, or help with something else entirely.

## 1. Goh Han (Tuesday, Dec 22, 2026, 3:53 PM (UTC+8))

# ROLE
You are a senior front-end engineer and computational number theorist. You will build a single-file, self-contained interactive dashboard. You are equally responsible for (a) mathematical correctness and (b) good UI/UX for a curious non-expert. Do not simplify the math into falsehoods; simplify only the presentation.

# OBJECTIVE
Build "MERSENNE WATCH" — an interactive, educational dashboard that:
1. Aggregates news and primary-source material about Mersenne primes, the Great Internet Mersenne Prime Search (GIMPS), and Mersenne-related records.
2. Teaches, hands-on, every algorithm used to decide whether a Mersenne candidate 2^p − 1 is prime.
3. Is honest about the difference between "composite eliminated by a cheap filter", "probable prime", and "proven prime".

# GROUND TRUTH TO SEED THE BUILD (verify live, then display with citations)
- A Mersenne number is M_p = 2^p − 1. If M_p is prime and p > 1, then p must be prime. p = 2 is the special case giving M_2 = 3.
- 52 known Mersenne primes. The largest known prime is M_136,279,841 (41,024,320 digits), found by GIMPS volunteer Luke Durant on 12 Oct 2024 and announced 21 Oct 2024 — the first found on a GPU, and the first from a cloud/consumer-GPU effort.
- All exponents below the 51st prime (p = 82,589,933) have been tested and verified. Every known Mersenne prime from M_521 onward was found by GIMPS or its predecessors.
- GIMPS was founded in January 1996 by George Woltman (with Scott Kurowski's PrimeNet and Richard Crandall's FFT work). It predates SETI@home as the first large distributed-computing project.
- EFF Cooperative Computing Awards: $150,000 for a 100-million-digit prime, $250,000 for a billion digits. M_136,279,841 is ~41 million digits, so the $150k prize is still unclaimed. Surface this prominently — it is the live incentive structure.
- Currently ~1.1 million+ known Mersenne factors catalogued; mersenne.ca tracks the factoring frontier.

# REQUIRED SECTIONS

## 1. Live news & signal feed
- Pull from: mersenne.org front page and press releases, the Mersenne Forum (mersenneforum.org), mersenne.ca status pages, PrimeGrid, arXiv (math.NT preprints mentioning Mersenne/primality testing), and general science press.
- Each item: source, date, 1–2 sentence summary, link, and a tag (DISCOVERY / FACTOR FOUND / SOFTWARE RELEASE / PAPER / RECORD / RUMOR).
- Client-side fetch with graceful degradation: if a source is CORS-blocked, show a cached snapshot with a "cached, not live" badge and a manual refresh. Never render an empty pane silently.
- Feed items that mention an exponent p should deep-link into the Candidate Inspector for that p.

## 2. Candidate pipeline
- Table of exponents currently in the pipeline, grouped by stage: trial factoring → P−1 → PRP/LL first-time test → certification / double-check.
- Columns: exponent, digits, current stage, bit level reached, B1/B2 bounds if any, assigned date, hardware class, ETA, and status colour.
- Let the user sort and filter. Click a row to open the Inspector.

## 3. Candidate Inspector
For any p the user types or clicks:
- Show M_p's digit count (floor(p·log10 2) + 1), the number of 64-bit words needed, and an estimated PRP runtime for CPU and GPU at a stated throughput.
- Show every completed stage with its result and cost.
- Show any known factor of M_p with how it was found and a working link to mersenne.ca/exponent/<p>.
- If p is composite, say so immediately and stop — M_p can't be prime.

## 4. Algorithm Lab (the heart of the build)
Each algorithm gets: a plain-language "what it does and why", the real recurrence or formula, a live stepper, a cost model, and a "where this fails" panel.

(a) **Trial factoring.** Interactive: pick p, pick a bit level, run it. Show k in 2kp + 1 form, the 8-residue-class prefilter (q ≡ ±1 mod 8), and the true cost curve. State clearly that TF only ever *proves compositeness*; failure to find a factor proves nothing.
(b) **Pollard P−1.** Sliders for B1 and B2, exponentiation by the stage-1 product, GCD extraction, and a live "probability of finding a factor" readout so the user feels the cost/benefit tradeoff GIMPS actually optimises.
(c) **Lucas–Lehmer test.** s_0 = 4; s_{k+1} = s_k² − 2 mod M_p; M_p prime iff s_{p−2} ≡ 0 (mod M_p). Animate the sequence for small p (p = 5, 7, 11, 13, 23, 29), let the user step or fast-forward, and show the residue collapsing to 0 for primes and wandering for composites. Include the proof sketch: the Lucas sequence V_n, the ring Z[√3], and why the test is exact rather than probabilistic.
(d) **PRP test.** Base-3 Fermat test with a Lucas-sequence enhancement, as GIMPS now runs it. Explain why PRP has replaced LL as the first-time test: cheaper, and far more robust to hardware error.
(e) **Multiplication under the hood.** Modular squaring of a 136-million-bit number is the actual bottleneck. Cover: schoolbook → Karatsuba → FFT convolution, then Crandall's Irrational Base Discrete Weighted Transform (IBDWT), which encodes the number in a non-integer base so the mod-2^p−1 reduction is free. Include the memory-bandwidth wall.
(f) **Error detection.** The Gerbicz error check (2019): a cheap residue check that catches essentially all FFT round

**Mersenne primes:**

I'll build MERSENNE WATCH as a single self-contained HTML file. Your message cuts off partway through the Error detection section, so I'm checking whether the rest reached me before I start.

**Mersenne primes:**

The rest of the brief didn't come through. It stops mid-sentence at "(f) **Error detection.** The Gerbicz error check (2019): a cheap residue check that catches essentially all FFT round". I didn't find a copy of it anywhere on my computer either.

Could you paste the rest, starting from that point? It probably covers the remaining algorithm sections, any later sections, the design requirements and how you'd like it delivered. If you'd rather I start now, I can build sections 1 to 3 and algorithm parts (a) to (e) while you send it.

## 2. Goh Han (Tuesday, Dec 22, 2026, 3:55 PM (UTC+8))

(f) **Error detection.** The Gerbicz error check (2019): a cheap residue check that catches essentially all FFT round-off errors, and why it turned a lottery into a reliable computation. Contrast with the old double-check system.
(g) **Certification.** PRP proof files, independent verification, and why a "probable prime" isn't published as a discovery until it's certified.

## 5. Cost & complexity calculator
Given p, compute: bit length, FFT size, memory footprint, operations at O(p log p log log p), and wall-clock time at user-adjustable throughput (GFLOP/s or GHz-days/day). Put it in real terms: "this is X times the age of the universe" or "X GPU-days ≈ $Y of electricity at $0.12/kWh."

## 6. History timeline
Synchronised, scrollable: Mersenne's 1644 conjecture and its errors; Euler; Lucas's 1876 hand proof of M_127; the 1952 SWAC run; the 1996 founding of GIMPS; each GIMPS discovery with finder and hardware; the 2019 Gerbicz check; the 2024 GPU discovery. Mark which entries were later *refuted*.

## 7. Glossary + derivations
Every technical term inline-definable via hover/click, plus a math panel that actually derives: why q = 2kp+1, why q ≡ ±1 mod 8, and why LL requires p odd and prime.

## 8. Quiz mode
10–15 questions with explanations: "Does finding no factor to 2^76 prove M_p prime?", "Why must p be prime?", "What does a PRP pass let you claim?", "Why does the Gerbicz check matter?" Score and re-explain wrong answers.

# INTERACTION & DESIGN REQUIREMENTS
- Single HTML file. No build step. Inline CSS/JS. Vanilla JS only, or React/Babel from a CDN if you prefer.
- Heavy computation in Web Workers so the UI never freezes. Use BigInt with Montgomery reduction; keep the lab's default exponents small (p ≤ 127) so steppers stay interactive, and warn before letting the user pick something enormous.
- Persistent state in localStorage: theme, last exponent, filter settings, quiz progress, collapsed panels.
- Dark mode by default with a light toggle; system-preference aware. Responsive to 380 px. Keyboard-navigable, ARIA-labelled, respects prefers-reduced-motion (disable animations, keep the steppers).
- Every numeric claim carries a source link or a "computed locally" label. Distinguish the two visibly.
- A "Data as of" timestamp in the header, refreshed on each load.

# ACCURACY RULES (non-negotiable)
- Never label a number prime from trial factoring, P−1, or a single PRP pass. Use exactly: "no factor found", "probable prime", "proven prime".
- State that LL is exact (deterministic for prime p) and PRP is probabilistic-but-extremely-strong; don't blur them.
- Don't imply GIMPS searches all primes — it searches Mersenne numbers specifically, because they're the only family with a cheap exact test.
- Cite mersenne.org/various/math.php and mersenne.org/various/works.php for the pipeline description.
- If a figure is uncertain or stale, say so inline rather than rounding it into false confidence.

# DELIVERABLE
1. The complete single-file `mersenne-watch.html`.
2. A short README block: data sources and their CORS status, known limitations, and how to swap in a proxy if a feed is blocked.

# ACCEPTANCE TESTS (self-check before you finish)
- Enter p = 11 in the Inspector: LL stepper reaches s_9 ≡ 0 and reports prime; M_11 = 2047 is correctly shown as composite via its factor 23 (found by trial factoring, since 23 = 2·1·11 + 1).
- Enter p = 15: immediately flagged composite because 15 is composite.
- Enter p = 136279841: shows 41,024,320 digits, the discovery date, and the finder — with no fabricated runtime numbers.
- Toggle every lab, resize to 380 px, and tab through the whole page without losing focus.
- Kill the network: the page still loads, shows cached/placeholder feed items with a clear badge, and every lab still works.

**Mersenne primes:**

Got the rest of the brief, thanks. I'm starting on MERSENNE WATCH now. First I'll check the ground-truth facts against live sources, since today is December 2026 and some of them may have changed since 2024.

**Mersenne primes:**

I've started building the dashboard. I'll check every fact in the brief against live sources, since the count of known Mersenne primes or the prize status may have changed since 2024. Before I send it, I'll run all your acceptance tests, including offline mode and the 380 px layout. When it's done, you'll get `mersenne-watch.html`, the README, and screenshots.

**Mersenne primes:**

I've checked the facts against live sources. There are still 52 known Mersenne primes, and M_136,279,841 is still the largest. Two things have moved on since your brief was written. On 4 Sep 2026, GIMPS confirmed M_82,589,933 as the 51st Mersenne prime. Every exponent below 84,339,187 has now been tested and verified. The EFF $150,000 and $250,000 prizes are both still unclaimed. Next I'm building the dashboard itself.

One problem with the acceptance tests: for p = 11, the Lucas–Lehmer stepper can't reach s₉ ≡ 0. M_11 = 2047 = 23 × 89 is composite, and I get s₉ ≡ 1736 (mod 2047), which correctly says "not prime". Did you mean p = 7? There, M_7 = 127 is prime and the sequence does end at 0. I'll build it with the correct maths either way, and I'll show p = 11 as composite via the factor 23, as your test also asks.

## 3. Goh Han (Tuesday, Dec 22, 2026, 4:11 PM (UTC+8))

I'm going to press pause on this project. I have to off this laptop for now. I will resume later.

**Mersenne primes:**

I've paused MERSENNE WATCH and stopped the build. It hadn't saved any dashboard files yet. The live fact check I'd already done is kept, along with your full brief, so we can pick up from there when you're back. The question about the p = 11 acceptance test is still open, but it doesn't block anything.

## 4. Goh Han (Tuesday, Dec 22, 2026, 5:09 PM (UTC+8))

Please proceed with your work.

**Mersenne primes:**

Welcome back. I'm picking MERSENNE WATCH up again, starting from the fact check I'd already finished. I'll use the correct maths for p = 11, so the Lucas–Lehmer stepper will show it as composite.

**Mersenne primes:**

The build is running again. When it's done, I'll send you `mersenne-watch.html`, the README and screenshots, along with the results of your acceptance tests.

**Mersenne primes:**

I'm gathering real PrimeNet records to seed the candidate pipeline, including current assignments at the verification and first-test frontiers. No dashboard file has been written yet. Building the page and its algorithm labs comes next, and then I'll run your acceptance tests.

**Mersenne primes:**

The data gathering is finished. The live facts match what I told you earlier, and I've recorded whether each feed can be loaded directly by the page. mersenne.org returns no permission header for browser fetches, and the Mersenne Forum, mersenne.ca and arXiv refused or limited requests, so those will need the cached snapshot and badges. No dashboard file has been saved yet, and I'll send it once it's built and tested.

**Mersenne primes:**

The build stopped with an error after the data gathering and before it saved any dashboard files, so there's nothing to show you yet. I'm restarting it, and this time the page will be saved to disk in stages so progress isn't lost if it stops again. Your laptop shows as offline, but that doesn't affect this work, which runs on my computer.

**Mersenne primes:**

The restarted build is making progress. It has refreshed the live data and started writing the page in parts: the styles and the page header are saved so far. Next come the sections and the algorithm labs, and then the acceptance tests.

**Mersenne primes:**

The first full version of `mersenne-watch.html` is saved, along with the README and screenshots. It still needs the acceptance tests, which are running now, so treat this as a draft until I've checked the results.

**Mersenne primes:**

MERSENNE WATCH is built, and I re-ran the acceptance tests myself: all 15 passed, with no console errors.

- **p = 11**: the Inspector flags it as composite and shows the factor 23 = 2·1·11 + 1. As I mentioned earlier, the Lucas–Lehmer stepper ends at s₉ ≡ 1736 (mod 2047), not 0, so it reports "not prime". p = 7 is offered as the prime example, and there the sequence does reach 0.
- **p = 15**: it's flagged straight away because 15 is composite.
- **p = 136,279,841**: it shows 41,024,320 digits, Luke Durant, and 12 Oct 2024, with no invented runtime.
- **Labs and layout**: all seven algorithm labs toggle. At 380 px there's no horizontal overflow, and tabbing moves through the controls without losing focus.
- **Saved settings and offline use**: the theme, last exponent and quiz progress survive a reload. With the network blocked, the page still loads, shows 12 cached feed items marked "Cached, not live", and the labs keep working.

The news feed will almost always show the cached snapshot from 22 Dec 2026. None of the six sources lets a browser page fetch them directly: mersenne.org, PrimeGrid and EFF don't allow it, and the Mersenne Forum, mersenne.ca and arXiv refused or rate-limited requests. The README explains how to route the feeds through a small proxy if you want live updates.

The facts are current as of today. There are still 52 known Mersenne primes, and M_136,279,841 is still the largest. GIMPS confirmed M_82,589,933 as the 51st on 4 Sep 2026, and every exponent below 84,339,187 has now been verified. Both EFF prizes are still unclaimed. Runtime figures are labelled as model estimates, and the Pollard P−1 probability uses an approximation, which the page says.

**Mersenne primes:**

[Attachment: mersenne-watch.html]

**Mersenne primes:**

[Attachment: README.md]

**Mersenne primes:**

The light-mode view is below.

## 5. Goh Han (Tuesday, Dec 22, 2026, 7:09 PM (UTC+8))

I want this dashboard to be in displayable as a dashboard in Grok bot app directly. Also, make sure to use LaTeX to wrap all relevant math expressions directly.

**Mersenne primes:**

I'll turn MERSENNE WATCH into a dashboard you can open directly in the Grok Bot app, and put the maths in LaTeX throughout. I'm checking what the app's built-in pages support first, especially interactive labs and LaTeX rendering.

**Mersenne primes:**

I'm rebuilding MERSENNE WATCH as a page you can open directly in the Grok Bot app. These pages can't load outside libraries like KaTeX, the usual LaTeX renderer for web pages. So I'm having the maths written as LaTeX and rendered on the page by its built-in equation display. If some LaTeX can't be rendered that way, I'll tell you exactly which parts. Your HTML file stays as it is.

**Mersenne primes:**

I'm reading through the existing dashboard's data and sections so the in-app page carries over the same content. No page has been created yet. Next I'll build it and set up the LaTeX rendering for the maths.

**Mersenne primes:**

MERSENNE WATCH is now a page you can open directly in the Grok Bot app: [MERSENNE WATCH](https://cursor.com/canvas/store-88e37a3e-153c-4f44-837d-d943e68b8d48/20b4d137-badd-45c4-a5b5-25d9b24939c9).

All the maths is written as LaTeX, both the standalone formulas and the expressions inside sentences, such as `$M_p = 2^p - 1$` and `$s_9 \equiv 1736 \pmod{2047}$`. The page turns that LaTeX into properly typeset maths using the app's equation display. I checked the page's source: every LaTeX command it uses is one the renderer handles, and the quiz options and explanations go through it too. I haven't seen the rendered page myself, though. A "Show raw LaTeX source" toggle in the Overview section shows the underlying LaTeX if you want to check it.

All eight sections and the seven interactive labs carried over, along with the facts as of 22 Dec 2026 and the correct handling of p = 11. The page follows the app's light or dark mode. There are three differences from the HTML file:
- The news feed always shows the cached snapshot from 22 Dec 2026, because pages in the app can't fetch live data.
- The lab calculations run directly in the page rather than in the background, so they stay limited to small exponents (p ≤ 127).
- Your settings and quiz progress reset when you reload the page.

Your original HTML file is unchanged.

## 6. Goh Han (Thursday, Dec 24, 2026, 11:13 PM (UTC+8))

For the Mersenne candidates, the current popular test only shows that if a candidate is composite using the PRP-3 test, but it does not know what are their smallest prime divisors. Is there a reason why people don't bother finding those exact factors?

**Mersenne primes:**

Good question. I'll check how GIMPS currently handles factoring before I answer, so I don't misstate their practice.

**Mersenne primes:**

Yes. The main reason is cost: once the PRP-3 test shows a candidate is composite, finding its factors doesn't help the search for new Mersenne primes, and for large candidates it can be extremely hard.

**Why the factors aren't needed:** GIMPS wants to know whether \(M_p = 2^p - 1\) is prime. A PRP result of "composite" settles that completely, and knowing the smallest prime divisor wouldn't change it. The PRP test works by computing a power modulo \(M_p\). If the result isn't what a prime would give, the number is composite, but the calculation never produces a divisor. That's true of the Lucas–Lehmer test too.

**Factoring is done, but beforehand and only so far:** GIMPS does look for factors, before the PRP test, to skip expensive tests. It uses trial factoring, which for exponents near 150 million goes up to factors of about \(2^{77}\). After that it uses Pollard's P−1 method, which can find larger factors when \(q-1\) has only small prime factors. GIMPS spends on this only while the expected saving is worth it. [GIMPS: The Math](https://www.mersenne.org/various/math.php) puts it as: the factoring cost must be less than the chance of finding a factor times the cost of the primality test. Once the PRP test has already been run, there's nothing left to save.

**Why the remaining factors are hard to find:** Any prime factor of \(M_p\) has the form \(2kp+1\). If trial factoring and P−1 found nothing, the smallest factor is usually far too big for trial division. For a candidate with an exponent of tens of millions, \(M_p\) has millions of digits, and its smallest factor may have dozens to millions of digits. The elliptic curve method (ECM) is the practical next step. How long it takes depends on the size of the smallest factor, not on the size of \(M_p\), so it works when that factor is moderately small and becomes hopeless when the factor is large. Fully factoring a number with millions of digits is far beyond current methods unless the factors happen to be of a special, easy form.

**Some people do look:** GIMPS has side projects that factor known composite Mersenne numbers using ECM and the P+1 method. These mostly target the smaller exponents, where ECM can still succeed. On [PrimeNet's exponent status pages](https://www.mersenne.org/report_exponent/), small exponents often show known factors and a note on whether what's left is composite. Large exponents usually just say composite, with a bound like "no factors below \(2^{71}\)".

So people aren't avoiding the factors out of indifference. For large candidates the smallest prime divisor is often unknown simply because nobody can find it in reasonable time.

## 7. Goh Han (Thursday, Dec 24, 2026, 11:26 PM (UTC+8))

For the first 100 primes p, is it reasonable to find the smallest prime divisor of (2^p - 1)? If yes, please list them all.

**Mersenne primes:**

I'll check this by computing it. The first 100 primes run from 2 to 541, so \(2^{541}-1\) has 163 digits, which should still be factorable. I'll work out the smallest prime divisor for each one and check the results against known factorizations.

## 8. Goh Han (Thursday, Dec 24, 2026, 11:31 PM (UTC+8))

List out the smallest divisors of (2^p - 1) live in real time, in ascending order of p.

**Mersenne primes:**

I'll compute the smallest divisor greater than 1 of \(2^p - 1\) for the first 100 primes \(p\), from 2 up to 541, and post them in order of \(p\) as they come in. My last attempt stopped before it computed anything, so I'm starting the calculation again now.

**Mersenne primes:**

Here are the first 32, for \(p\) from 2 to 131. When \(2^p - 1\) is itself prime, its smallest divisor greater than 1 is the number itself, and I've marked those rows "prime".

| # | \(p\) | Smallest divisor of \(2^p - 1\) | \(2^p - 1\) |
|---|---|---|---|
| 1 | 2 | 3 | prime |
| 2 | 3 | 7 | prime |
| 3 | 5 | 31 | prime |
| 4 | 7 | 127 | prime |
| 5 | 11 | 23 | composite |
| 6 | 13 | 8191 | prime |
| 7 | 17 | 131071 | prime |
| 8 | 19 | 524287 | prime |
| 9 | 23 | 47 | composite |
| 10 | 29 | 233 | composite |
| 11 | 31 | 2147483647 | prime |
| 12 | 37 | 223 | composite |
| 13 | 41 | 13367 | composite |
| 14 | 43 | 431 | composite |
| 15 | 47 | 2351 | composite |
| 16 | 53 | 6361 | composite |
| 17 | 59 | 179951 | composite |
| 18 | 61 | 2305843009213693951 | prime |
| 19 | 67 | 193707721 | composite |
| 20 | 71 | 228479 | composite |
| 21 | 73 | 439 | composite |
| 22 | 79 | 2687 | composite |
| 23 | 83 | 167 | composite |
| 24 | 89 | 618970019642690137449562111 | prime |
| 25 | 97 | 11447 | composite |
| 26 | 101 | 7432339208719 | composite |
| 27 | 103 | 2550183799 | composite |
| 28 | 107 | 162259276829213363391578010288127 | prime |
| 29 | 109 | 745988807 | composite |
| 30 | 113 | 3391 | composite |
| 31 | 127 | 170141183460469231731687303715884105727 | prime |
| 32 | 131 | 263 | composite |

The calculation has now been stuck for over a minute on \(p = 137\), because the standard factoring tool is slow when the smallest factor is large. I'm switching to a method better suited to Mersenne numbers, and I'll post the rest as they're found.

## 9. Goh Han (Thursday, Dec 24, 2026, 11:37 PM (UTC+8))

Also, state what are the tools/algorithms you used to find these prime factors.

**Mersenne primes:**

Will do. I'll list the tools and algorithms along with the divisors. I'm checking how far the calculation has got first.

## 10. Goh Han (Thursday, Dec 24, 2026, 11:51 PM (UTC+8))

It seems that you're stuck for a long time. Let's just produce the list for what you've gotten so far and call it a day. But don't forgot to answer my previous request.

**Mersenne primes:**

Understood. I'll gather what's been computed and checked so far, then send you that list along with the tools and algorithms I used.

**Mersenne primes:**

Yes, it's reasonable for the first 100 primes, which run from \(p = 2\) to \(p = 541\). \(2^{541}-1\) has 163 digits, and all of these factorizations are already known. My own calculation got through the first 32, up to \(p = 131\), before it stalled on \(p = 137\). Here are those 32 in order of \(p\). "Smallest divisor" means the smallest divisor greater than 1. When \(2^p - 1\) is prime, that divisor is the number itself.

| # | \(p\) | Smallest divisor of \(2^p - 1\) | \(2^p - 1\) |
|---|---|---|---|
| 1 | 2 | 3 | prime |
| 2 | 3 | 7 | prime |
| 3 | 5 | 31 | prime |
| 4 | 7 | 127 | prime |
| 5 | 11 | 23 | composite |
| 6 | 13 | 8191 | prime |
| 7 | 17 | 131071 | prime |
| 8 | 19 | 524287 | prime |
| 9 | 23 | 47 | composite |
| 10 | 29 | 233 | composite |
| 11 | 31 | 2147483647 | prime |
| 12 | 37 | 223 | composite |
| 13 | 41 | 13367 | composite |
| 14 | 43 | 431 | composite |
| 15 | 47 | 2351 | composite |
| 16 | 53 | 6361 | composite |
| 17 | 59 | 179951 | composite |
| 18 | 61 | 2305843009213693951 | prime |
| 19 | 67 | 193707721 | composite |
| 20 | 71 | 228479 | composite |
| 21 | 73 | 439 | composite |
| 22 | 79 | 2687 | composite |
| 23 | 83 | 167 | composite |
| 24 | 89 | 618970019642690137449562111 | prime |
| 25 | 97 | 11447 | composite |
| 26 | 101 | 7432339208719 | composite |
| 27 | 103 | 2550183799 | composite |
| 28 | 107 | 162259276829213363391578010288127 | prime |
| 29 | 109 | 745988807 | composite |
| 30 | 113 | 3391 | composite |
| 31 | 127 | 170141183460469231731687303715884105727 | prime |
| 32 | 131 | 263 | composite |

**Tools and algorithms**:
- **GNU `factor`**: the standard Linux factoring command. It produced the complete factorizations for \(p\) from 2 to 131, and the smallest prime factor is the first one it lists. It then got stuck on \(p = 137\), where the smallest factor is \(32032215596496435569\).
- **Primality tests**: I used `gmpy2`, a Python library for fast large-integer arithmetic, to test whether each \(2^p - 1\) and each divisor is prime.
- **Trial division**: I checked candidate divisors of the form \(2kp+1\) that are \(1\) or \(7 \pmod 8\), in increasing order. Every prime factor of \(2^p - 1\) has that form, so the first one that divides is the smallest. This independently confirmed entries 1 to 25.
- **SymPy `factorint`**: SymPy is a Python mathematics library, and its `factorint` function combines trial division, Pollard's rho, Pollard's \(p-1\) and the elliptic curve method. In a separate test it fully factored the cases \(p = 101, 137, 149, 197, 227\) and \(293\). It didn't finish \(p = 523\) within about 5 minutes.
- **Cross-check**: all 32 entries match the published list [OEIS A016047](https://oeis.org/A016047), "Smallest prime factor of Mersenne numbers \(2^p - 1\), where \(p\) is prime".

The bottleneck was checking that no smaller factor exists when the smallest factor is large, not finding a factor at all. If you'd like the remaining 68 later, I can take them from the published list and check each one for divisibility and primality.

## 11. Goh Han (Thursday, Dec 24, 2026, 11:59 PM (UTC+8))

Publish this in the Mersenne page that you've built recently.

**Mersenne primes:**

I'll add the smallest-divisor list for the first 32 primes, together with the tools and algorithms used, to the MERSENNE WATCH page in the app. First I'm checking the page as it is now.

**Mersenne primes:**

I've added the smallest-divisor results to [MERSENNE WATCH](https://cursor.com/canvas/store-88e37a3e-153c-4f44-837d-d943e68b8d48/20b4d137-badd-45c4-a5b5-25d9b24939c9) as a new section 9, "Smallest Divisors of 2^p - 1 for the First Primes p", placed after the quiz and listed in the contents.

The section has the table of 32 entries, from \(p = 2\) to \(p = 131\), with each \(2^p - 1\) marked prime or composite. I checked the table against the computed results and all 32 rows match. It also explains why the later factors are hard to pin down, lists the tools and algorithms used, and links to OEIS A016047. The caption says the calculation stopped at \(p = 137\), so the other 68 of the first 100 primes aren't included yet. The maths on the page is written in LaTeX, like the rest of the dashboard.

The page compiled without errors, but I haven't looked at how it renders. The standalone HTML file is unchanged, and the page is still private to you.

## 12. Goh Han (Friday, Dec 25, 2026, 12:01 AM (UTC+8))

Find if there's any research done on finding the smallest prime divisors of Mersenne candidates. Spend at least 10 minutes on this task.

**Mersenne primes:**

I'll look into research on finding the smallest prime divisors of Mersenne numbers, and I'll spend at least 10 minutes on it. I'll cover papers, factor tables, and the methods people use, then report what I find.

**Mersenne primes:**

The search is underway. I'm going through factor tables, papers on factoring methods, and any results on how big the smallest prime divisor tends to be. I'll send you what I find once the search is done.

**Mersenne primes:**

So far I've found the Cunningham tables, the standard published tables of factorizations of \(2^n - 1\). The current online edition covers odd \(n\) below 1500 and includes every prime exponent in that range. I'm checking those tables against the first 100 primes now. Next I'll look for papers on factoring methods and on how large the smallest prime divisor tends to be, and I'll keep going until at least 10 minutes have passed.

**Mersenne primes:**

The Cunningham tables do give complete factorizations for all of the first 100 prime exponents, so the smallest divisors for all 100 can be read straight from them. I'm now checking those values, but the check that no smaller divisor exists is slow for the largest factors, so I'm limiting it. After that I'll finish the search for papers on factoring methods and on smallest prime divisors, then send you the findings.

**Mersenne primes:**

The check on the table values got stuck in a slow loop, so I stopped it. The Cunningham tables already list the factors in increasing order, and I'll compare the extracted values with OEIS A016047 instead. I'm now doing the literature search on papers about factoring methods, records, and smallest prime divisors, and I'll send you the findings when it's done.

**Mersenne primes:**

The literature search is moving along. It's now checking the record lists for factors found by the P−1, P+1 and elliptic curve methods, the Cunningham project's latest tables, and related OEIS sequences. The smallest divisors taken from the Cunningham tables also match OEIS A016047 for all of the first 100 primes. I'll send the full findings once the sources have been checked.

**Mersenne primes:**

Yes, there is research, but it's spread across factor tables, work on factoring methods, and theory about the prime divisors of Mersenne numbers. I didn't find a paper whose main subject is the smallest prime divisor of \(2^p - 1\) itself. The search ran for about half an hour in total.

**Tables and databases**:
- **Cunningham project**: the standard reference is Brillhart, Lehmer, Selfridge, Tuckerman and Wagstaff, *Factorizations of \(b^n \pm 1\)* (AMS Contemporary Mathematics 22). Sam Wagstaff keeps updated tables at [The Cunningham Project](https://homes.cerias.purdue.edu/~ssw/cun/), with the main tables dated 29 Nov 2026. The table for \(2^n - 1\) gives complete factorizations for all of the first 100 prime exponents. I compared the smallest factors read from it with [OEIS A016047](https://oeis.org/A016047), and all 100 agree. So the full list you asked for earlier is known from published tables, even though my own calculation stopped at \(p = 131\).
- **OEIS**: A016047 lists the smallest prime factor of \(2^p - 1\) for prime \(p\), and A136030 lists it for composite Mersenne numbers only. [A247228](https://oeis.org/A247228) lists the exponents that set records for a large smallest prime factor: 11, 23, 29, 41, 59, 67, 101, 137, 149, 293 and 523. The smallest prime factor of \(2^{523}-1\) has 69 digits. OEIS says the next record is "probably" \(p = 1237\), where the smallest known factor has 70 digits.
- **Where the smallest divisor is unknown**: the Cunningham tables still have gaps. As of 30 Nov 2026, the first unfactored entries in the \(2^n - 1\) table include \(2^{1229}-1\), \(2^{1231}-1\) and \(2^{1237}-1\). For these, some factors are known, but a composite part is left unfactored. So a known factor is not guaranteed to be the smallest one. For \(2^{1237}-1\), [factordb](https://factordb.com) lists only one known factor, a 70-digit prime found by the elliptic curve method (ECM) in 2010.
- **Other collections**: [PlanetMath's table of factors of small Mersenne numbers](https://planetmath.org/tableoffactorsofsmallmersennenumbers) and the [Mers Project factor files](https://mers.sourceforge.io/mersenne.html).

**Factoring methods and records**:
- [GIMPS: The Math](https://www.mersenne.org/various/math.php) explains trial factoring and P−1, and says ECM is used on some of the smallest composite Mersenne numbers. [PrimeNet's ECM report](https://www.mersenne.org/report_ecm/) tracks ECM work on small exponents, including 1229, 1231 and 1237.
- **ECM records**: [Zimmermann's top-50 list of ECM factors](https://www.loria.fr/~zimmerma/records/top50.html) includes a 74-digit factor of \(2^{8863}-1\) found by R. Propper on 8 Aug 2025.
- **P−1 records**: [Zimmermann's P−1 record list](http://www.loria.fr/~zimmerma/records/Pminus1.html) includes a 63-digit factor of \(2^{43853}-1\), found by GIMPS contributor T. Masser on 27 Aug 2025.
- **Number field sieve**: [Wikipedia's integer factorization records](https://en.wikipedia.org/wiki/Integer_factorization_records) says \(2^{1277}-1\), a 385-digit number, was factored in September 2026 and is the current record for the special number field sieve.

**Theory**:
- Most of the theory is about the largest prime factor or about how many prime divisors a Mersenne number has, not the smallest. Examples are Erdős and Shorey (Acta Arithmetica, 1976), Murata and Pomerance (2004), and [Ford, Luca and Shparlinski (2009)](https://arxiv.org/abs/0704.1327).
- On how the prime divisors are distributed, there are Gillies (Mathematics of Computation, 1964) and Wagstaff, "Divisors of Mersenne numbers" (Mathematics of Computation, 1983).
- Recent papers from 2020 to 2026, such as [Kovač and Luca](https://arxiv.org/abs/2506.04883), also study the number of divisors rather than the smallest one.
- I found no theorem or heuristic specifically about how large the smallest prime divisor of \(2^p - 1\) is. A 2014 [Math Stack Exchange question](https://math.stackexchange.com/questions/890834) asking for known results got only elementary answers.

One caveat is that I only saw the abstracts or opening pages of the theoretical papers, because the journal PDFs were blocked. I can add the full list of 100 smallest divisors to section 9 of the MERSENNE WATCH page if you'd like.

## 13. Goh Han (Friday, Dec 25, 2026, 12:55 AM (UTC+8))

What do you think is the computation power needed to find the smallest prime factor of (2^1229 - 1)?

Separately, explain on this text: `special number field sieve` that you've stated earlier. I'm interested to know what's so special about this number field sieve.

Furthermore, due to the advancement in AI, is there any breakthrough in finding any (not necessarily the smallest) prime factors of Mersenne candidates?

**Mersenne primes:**

I'll look into all three: how much computing power the smallest factor of \(2^{1229}-1\) would take, what makes the special number field sieve "special", and whether AI has led to any breakthroughs in factoring Mersenne candidates. I'm starting by checking the current factorisation status of \(2^{1229}-1\).

**Mersenne primes:**

Almost no computing power is needed, because the smallest prime factor of \(2^{1229}-1\) is already known: it's \(36871\). What's still unknown is the full factorisation, not the smallest factor.

Every prime factor of \(2^{1229}-1\) has the form \(2k \cdot 1229 + 1\), since 1229 is prime. I checked every prime of that form below \(36871\), which is only 14 candidates, and none of them divides \(2^{1229}-1\). I also checked that \(36871\) is prime and does divide it. That took a fraction of a second on my computer.

Here's how the number splits up, from the [Cunningham tables](https://homes.cerias.purdue.edu/~ssw/cun/) and [factordb](https://factordb.com):

$$
2^{1229}-1 = 36871 \cdot 46703 \cdot 10543179280661916121033 \cdot P_{55} \cdot C_{284}
$$

\(P_{55}\) is a known 55-digit prime. \(C_{284}\) is a 284-digit composite whose own factors are still unknown. Those unknown factors must all be bigger than \(36871\), because of the check above. So they can't change the smallest factor. The Cunningham project lists \(2^{1229}-1\) as its most wanted number, and its tables (last updated 30 Nov 2026) still show \(C_{284}\) unfactored.

Splitting \(C_{284}\) is the hard part. It no longer has the special form \(2^n - 1\), so the general number field sieve would be needed rather than the special one. For scale, RSA-260, a 260-digit number, took about 4,900 GPU-days on Nvidia B200-class GPUs in September 2026. A 284-digit number would take substantially more, but I haven't found a published estimate for this particular cofactor.

**Mersenne primes:**

The "special" in special number field sieve (SNFS) means the number being factored has a special algebraic form, \(r^e \pm s\), where \(r\) and \(s\) are small. Mersenne numbers \(2^p - 1\) are the classic example. The general number field sieve (GNFS) works for any integer, including RSA numbers.

Both versions need a polynomial \(f\) and a number \(m\) with \(f(m) \equiv 0 \pmod n\). For a special-form number, that polynomial can be chosen with very small coefficients. For example, \(2^{1229}-1\) is a root of a low-degree polynomial built from powers of 2. For a general number, the coefficients come from writing \(n\) in some base, so they're much larger. Smaller coefficients make the values that have to be smooth smaller, so SNFS finds the needed relations faster.

The running time of both is written as \(L_n[1/3, c]\). That means roughly \(\exp\!\big(c\,(\ln n)^{1/3}(\ln \ln n)^{2/3}\big)\). For SNFS, \(c = (32/9)^{1/3} \approx 1.526\), and for GNFS, \(c = (64/9)^{1/3} \approx 1.923\). So SNFS has the same overall shape but a smaller constant, which is why special-form numbers much larger than the RSA records can be factored. The current SNFS record is \(2^{1277}-1\), which has 385 digits and was factored in September 2026. See [Special number field sieve on Wikipedia](https://www.wikipedia.org/wiki/Special_number_field_sieve).

**Mersenne primes:**

AI has helped with one real Mersenne factorisation, but by writing faster software, not by inventing a new way to find factors.

- **Mersenne record**: Eric Lu of Cognition reported the complete factorisation of \(2^{1277}-1\), the 385-digit SNFS record, in an appendix to his September 2026 RSA-260 announcement. For RSA-260, he credited Cognition's AI coding agent Devin with building a GPU version of CADO-NFS, the open-source number field sieve software. The reports I found don't say whether Devin was also used for the Mersenne computation. See [the RSA-260 report](https://postquantum.com/security-pqc/sa-260-factored-gpu-devin/).
- **RSA-896**: on 19 Sep 2026, Stephen Weis factored the 270-digit RSA-896. He said Claude helped port CADO-NFS to GPUs and manage the runs on idle GPUs. He also said there was no new factoring algorithm.
- **AI that learns to factor**: a Google DeepMind paper from November 2026 trained a diffusion model to recover the factors of semiprimes. Its best result was 68-bit numbers, about 21 digits, and the authors say it's less efficient than classical algorithms ([arXiv 2611.10202](https://arxiv.org/abs/2611.10202)). That's far below the size of Mersenne cofactors like the 284-digit one above.
- **Theory**: in late November 2026, Google said its Gemini-based system Cogentic produced a proof of an algorithm whose proven running time matches the number field sieve's. Google says this algorithm is much slower in practice, and it doesn't find any particular factors. Some reports said it hadn't been independently verified yet, while a later Google statement said the results were checked by experts or in Lean.

So the practical gain from AI so far is cheaper implementations of the existing sieves, which makes big special-form numbers like \(2^{1277}-1\) more reachable. I found no AI method that finds factors of Mersenne candidates better than trial factoring, P−1, ECM or the number field sieve.

## 14. Goh Han (Friday, Dec 25, 2026, 1:01 AM (UTC+8))

You earlier said: `What's still unknown is the full factorisation, not the smallest factor.`. Sorry I misspoke, I meant to ask what does it take (in terms of computation powers and GPUs or equivalent) to find the smallest prime divisor of a Mersenne candidate? I currently am not interested in the prime factorization of a Mersenne candidate.

Based on your findings earlier, identify what's the smallest prime p such that we do not know the smallest prime factor of (2^p - 1).

**Mersenne primes:**

Got it, you mean the smallest prime divisor, not the full factorisation. I'll find the smallest prime \(p\) where the smallest prime factor of \(2^p - 1\) is still unknown, and work out what finding it would take in computing power. I'm starting from the Cunningham tables and factordb.

**Mersenne primes:**

The smallest prime \(p\) where the smallest prime factor of \(2^p - 1\) is unknown is \(p = 1237\).

- **Why it's unknown**: \(2^{1237}-1\) has one known prime factor, a 70-digit number of about 231 bits, and a 303-digit composite cofactor. [GIMPS](https://www.mersenne.org/report_exponent/?exp_lo=1237&exp_hi=1237) has trial-factored it only up to \(2^{68}\). So a factor somewhere between \(2^{68}\) and the 231-bit known factor could still be hiding in that cofactor. [OEIS A016047](https://oeis.org/A016047) says the same: trial factoring has only reached 60 bits, which was later extended to 68.
- **Why nothing smaller qualifies**: [A016047](https://oeis.org/A016047) lists the smallest prime factor for every prime \(p\) up to 1231, and stops there. The only prime exponents below 1237 whose Mersenne numbers aren't fully factored are 1229 and 1231. Both have small known factors: \(36871\) for 1229, and \(531793\) for 1231. I checked every possible factor of the form \(2kp+1\) below each of those, and none divides. So both smallest factors are proven.

**Mersenne primes:**

For \(p = 1237\), proving the smallest prime factor by trial factoring is far beyond any computing power that exists. The only realistic way to settle it is to fully factor the number.

**Trial factoring**: to prove the smallest factor, you'd have to test every candidate of the form \(2k \cdot 1237 + 1\) from \(2^{68}\) up to the known 231-bit factor. That's about \(10^{66}\) candidates.
- My computer's CPU checks about \(3 \times 10^7\) candidates per second on one core. I measured that with a small trial-factoring program, and confirmed it finds the known factor of \(2^{137}-1\). At that speed, one core would need about \(10^{51}\) years.
- A GPU running the GIMPS trial-factoring software can be a few hundred times faster. One forum log shows about \(1.2 \times 10^{10}\) candidates per second. Even a million such GPUs would need about \(10^{42}\) years.
- The work roughly doubles for every extra bit you search. A million of those GPUs running for a year would only get from 68 bits to about 90 bits. Existing GPU trial-factoring programs also stop at around 92 to 95 bits, well short of 231.

**ECM** (the elliptic curve method): this can find a smaller factor if one exists, but finding nothing doesn't prove there isn't one. GIMPS has finished ECM through 60-digit factors for 1237 and is partway through the 65-digit level, with 112,384 of 194,238 curves done. Its estimate is that a factor below \(2^{204}\) is very unlikely. So the 70-digit factor is very probably the smallest, but that's not a proof.

**Full factoring**: \(2^{1237}-1\) has 373 digits, and it has the special form \(2^n - 1\), so the special number field sieve applies. The current record for that method is the 385-digit \(2^{1277}-1\), factored in September 2026. So a computation on that scale should be able to factor \(2^{1237}-1\) completely, and the smallest prime factor would then be known. I haven't found a published cost estimate for this specific number.

In general, the cost depends on how big the smallest factor turns out to be. If it's small, trial factoring finds it cheaply, and if it's below the trial-factoring bound already reached, it's already known. If it's large, trial factoring becomes hopeless, and a full factorisation is what settles it.

## 15. Goh Han (Friday, Dec 25, 2026, 1:25 AM (UTC+8))

Let's try a different approach: Suppose my goal is to explicitly state a Mersenne candidate by stating one of its divisor. Which Mersenne candidate is suitable for this project?

**Mersenne primes:**

I'll check what we covered earlier so I pick a candidate that fits this idea, then come back with a recommendation.

**Mersenne primes:**

I'd pick \(p = 1619\), meaning \(2^{1619}-1\). It's the smallest composite Mersenne candidate with no known divisor at all, so finding even one divisor would be a new result.

**Why one divisor is enough to name the candidate:** if a number \(d > 1\) divides \(2^p-1\) and \(p\) is prime, then \(p\) is the multiplicative order of 2 modulo \(d\). In other words, \(p\) is the smallest positive integer with \(2^p \equiv 1 \pmod d\). So writing down any single divisor, prime or not, pins down exactly one candidate. The divisor doesn't have to be the smallest one.

**Why 1619 and not 1237:** \(2^{1237}-1\) already has a known 70-digit divisor, so it can already be stated that way. What's unknown there is only whether a smaller divisor exists. Every prime exponent from 1229 up to 1613 has at least one known divisor. I checked this on the [GIMPS exponent status pages](https://www.mersenne.org/report_exponent/?exp_lo=1619&exp_hi=1619), and it matches Wikipedia's note that \(M_{1619}\) is the smallest composite Mersenne number with no known factors as of September 2026.

**What's known about 1619:**
- The Lucas–Lehmer test has proven \(2^{1619}-1\) composite, and that number has 488 digits.
- Trial factoring found no divisor below \(2^{66}\).
- ECM, a method that looks for factors without proving none exist, has been completed through 65-digit factors. The 70-digit level is about halfway done, with 176,191 of 350,860 curves finished. P−1 searches with very large bounds have also found nothing.
- GIMPS estimates that a divisor below \(2^{219}\) is very unlikely.

**How hard it would be:** finding any divisor is easier than proving which divisor is the smallest. You can stop as soon as one turns up, and you never have to rule out smaller ones. Even so, 1619 is a hard target. Its small possible divisors have already been ruled out, and ECM has searched well beyond that. The sure way is to factor the whole number with the special number field sieve. At 488 digits, though, it's well above the current record of 385 digits for that method. So a new divisor is more likely to come from continued ECM work than from a full factorisation.

If by "suitable" you meant a candidate where we can already write down a divisor, then 1237 works, using its known 70-digit divisor. Tell me which sense you meant, and I can go further on that candidate.

## 16. Goh Han (Friday, Dec 25, 2026, 1:33 AM (UTC+8))

Elaborate on the "How hard it would be" section. Also, brainstorm with me on how you would you like find a prime divisor of (2^1619 - 1). Think long and hard about it.

**Mersenne primes:**

I'll dig into how hard \(2^{1619}-1\) really is and think through the ways a prime divisor could be found. I'll check the current GIMPS effort on 1619, ECM and P−1 limits, and how far the special number field sieve has reached, then come back with a fuller assessment and some ideas.

## 17. Goh Han (Friday, Dec 25, 2026, 1:35 AM (UTC+8))

Separately, what is the second smallest and third smallest Mersenne candidate that also fits this criteria?

**Mersenne primes:**

I'll look for the next two composite Mersenne candidates after \(p = 1619\) that have no known divisor. I'm checking the GIMPS status pages for the prime exponents above 1619, while the work on how hard 1619 is continues separately.

**Mersenne primes:**

The second smallest is \(p = 1753\), and the third smallest is \(p = 2267\). Here "fits this criteria" means a composite Mersenne candidate with no known divisor at all, the same test that made 1619 the smallest.

I checked the GIMPS status page for every prime exponent from 1621 to 2273. Every one except 1753 and 2267 has at least one known prime factor, apart from 2203, which is a Mersenne prime.

- **\(p = 1753\)**: \(2^{1753}-1\) has 528 digits. The Lucas–Lehmer test has proven it composite, and trial factoring found no divisor below \(2^{66}\). ECM has been completed through 65-digit factors, and the 70-digit level is 80,918 of 350,860 curves done. GIMPS estimates that a divisor below \(2^{215}\) is very unlikely.
- **\(p = 2267\)**: \(2^{2267}-1\) has 683 digits. It is also proven composite by Lucas–Lehmer, with no divisor below \(2^{66}\). ECM has reached 182,756 of 194,238 curves at the 65-digit level, so that level isn't finished yet. GIMPS estimates that a divisor below \(2^{210}\) is very unlikely.

The next one after these is \(p = 2273\). I'm still working on how hard 1619 is and on ideas for finding a divisor, and I'll send that separately.

**Mersenne primes:**

Finding a prime divisor of \(2^{1619}-1\) is hard but not hopeless. ECM, the elliptic curve method, is the best chance for an individual or volunteers, but it probably won't succeed, because the smallest divisor is more likely than not too large for ECM. The special number field sieve (SNFS) would settle it for certain, but it needs cluster-scale computing, on the order of a few hundred high-end GPU-years.

**Where 1619 stands now**, from the [GIMPS status page](https://www.mersenne.org/report_exponent/?exp_lo=1619&exp_hi=1619), checked today:
- The Lucas–Lehmer test has proven it composite, and no factor has been found. The number has 488 digits, or 1,619 bits.
- Trial factoring found no divisor below \(2^{66}\), about 20 digits.
- P−1 has been pushed to \(B_1 = 5 \times 10^{13}\), so there's little left to gain there.
- ECM is complete through 65-digit factors and about halfway through the 70-digit level, with 176,191 of 350,860 curves done. Volunteers are still working on it.
- GIMPS gives it a "T-level" of 67.5. That means there's about a 37% chance a 67.5-digit divisor would have been missed so far, and about a 0.5% chance for one of about 62.5 digits.

**How big the smallest divisor probably is.** This is a heuristic estimate, not a measurement. Divisors of Mersenne numbers behave statistically much like those of random numbers of the same size. I combined that with the fact that 1619 has already survived all this ECM work.
- Below 70 digits: about 4%.
- 70 to 80 digits: about 15%.
- 80 to 100 digits: about 23%.
- 100 digits or more: about 59%.
- The median is around 110 digits, and about 12% of the probability sits near 200 to 244 digits, where the number would split into two factors of similar size.

So even a large ECM effort is more likely to fail than succeed. About four-fifths of the probability lies above 80 digits, which is past the practical reach of ECM.

**What more ECM would cost and buy.** The costs below are Stage 1 only, counted in RTX 4090 GPU-days. A forum benchmark measured 8,192 curves a day on 1619 at \(B_1 = 8 \times 10^8\). Stage 2 runs on CPUs and adds roughly 30–60% more work.

| ECM level reached | Extra work from today | Chance of finding a divisor |
|---|---|---|
| 70 digits (finish the current level) | about 64 GPU-days | about 5% |
| 75 digits | about 0.85 GPU-years | about 13% |
| 80 digits | about 4 GPU-years | about 21% |
| 85 digits | about 17 GPU-years | about 27% |
| 90 digits | about 77 GPU-years | about 33% |

The returns shrink fast. Each extra 5 digits multiplies the work by about 4 to 5, but adds only about 6 or 7 percentage points of chance. For comparison, the largest factor ever found by ECM has 83 digits, found in 2013 ([Zimmermann's ECM records](https://members.loria.fr/PZimmermann/records/top50.html)).

**Mersenne primes:**

**The special number field sieve** is guaranteed to find a divisor, because it factors the whole number. \(2^{1619}-1\) has the special form the method is built for. Two suitable polynomials are \(f(x) = x^6 - 2\) with \(m = 2^{270}\), and \(f(x) = 4x^7 - 1\) with \(m = 2^{231}\).

Using the method's running-time formula, \(L_n[1/3, 1.526]\), SNFS on this 488-digit number is about 280 times harder than the current 385-digit record, \(2^{1277}-1\). It's about 11 times harder than RSA-260, which took about 13.4 GPU-years on B200-class GPUs, and about 7 times easier than the roughly 1,000 GPU-years estimated for RSA-1024. That puts it at roughly 150 to 500 B200-class GPU-years. This is an extrapolation and could be off by a factor of 2 to 5. It's a frontier project, but no longer out of reach for a large GPU cluster.

**Other methods:**
- **Trial factoring** won't help. Any remaining divisor is very likely above \(2^{219}\), and GPU trial factoring stops around 92 to 95 bits.
- **Williams' P+1** is the one real gap. It has only been run to \(B_1 = 6.45 \times 10^9\) on two starting values, about 7,750 times lower than P−1. Even so, the chance of a hit stays well under 0.1%, because it only works when a divisor \(q\) has \(q+1\) made of small primes.
- **Algebraic factorisations** don't exist, because the exponent 1619 is prime.
- **Pollard's rho** would need on the order of \(10^{35}\) operations for a 70-digit divisor.
- **Quantum**: interpolating [Gidney's 2025 estimates](https://arxiv.org/abs/2505.15917) gives roughly 1,130 logical qubits, or about 700,000 to 800,000 physical qubits, for a 1,619-bit number. Current machines are far short of that.
- **AI** has made the sieve software faster on GPUs, but hasn't produced a new factoring algorithm.

**How I'd go about it**, from most to least promising:
1. **Push for an SNFS run** with GPU CADO-NFS, the open-source number field sieve software, using one of the polynomials above. It's the only route that's certain to succeed. It would need a sponsor with a large GPU cluster, such as an AI lab or a supercomputing grant, or a coordinated volunteer GPU effort.
2. **Join the ECM effort already running on 1619 through GIMPS.** GPUs would run Stage 1 and CPUs Stage 2. Finishing the 70-digit level is modest, and going on to 75 or 80 digits gives roughly a 13–21% chance. That's the best realistic shot without cluster resources.
3. **Run a deep P+1 search** on 4 to 6 starting values, up to \(B_1\) of \(10^{12}\) to \(10^{13}\), with Prime95. It costs only a few CPU-weeks and closes the gap with P−1, though the odds are tiny.
4. **Otherwise, wait.** Future GPU sieve projects or quantum hardware could make it routine, but that's years away.

My computer has 8 CPU cores and no GPU, so it can't run a serious ECM or SNFS campaign. It can run a modest P+1 search, and it can check any claimed divisor instantly by testing \(2^{1619} \equiv 1 \pmod d\) and proving \(d\) prime.

Which direction appeals to you? I could start with the P+1 search, or look into what joining the GIMPS ECM effort would involve.

## 18. Goh Han (Friday, Dec 25, 2026, 1:44 AM (UTC+8))

Test roughly how long it takes to find a prime factor using Nvidia RTX 4090.

**Mersenne primes:**

I'll check whether there's an RTX 4090 I can actually run on. If there isn't, I'll estimate the time from published 4090 benchmarks and from timings on my computer. I'm assuming you mean finding a prime divisor of \(2^{1619}-1\), so tell me if you meant a different number.

**Mersenne primes:**

I couldn't run a real RTX 4090 test. My computer has no GPU, and your desktop (DESKTOP-UJREBLK) only has Intel UHD Graphics 620. So I tested ECM, the elliptic curve method, on my computer's CPU instead. Then I scaled those timings to a 4090 using a published 4090 benchmark on \(2^{1619}-1\).

**What I measured on my CPU:**
- I wrote a small ECM program and checked it on numbers with known factors. It found \(7432339208719\), a factor of \(2^{101}-1\), and \(2349023\), a factor of \(2^{167}-1\).
- On \(2^{1619}-1\), one ECM curve at \(B_1 = 10^6\) took about 31.3 seconds on one CPU core. The time grows in proportion to \(B_1\). As expected, it found no factor.

**Scaled to one RTX 4090:** a forum benchmark reported 8,192 curves a day on \(2^{1619}-1\) at \(B_1 = 8 \times 10^8\), about 10.5 seconds per curve. That makes a 4090 roughly 2,400 times faster than one of my CPU cores.
- At the \(B_1 = 2.4 \times 10^9\) setting GIMPS uses for the 70-digit level, one curve takes about 32 seconds.
- Finishing the current 70-digit level means about 174,700 more curves, or roughly 64 days on one 4090. That adds only about a 5% chance of finding a divisor.
- Going on to the 75-digit level would take about 0.85 GPU-years, for about a 13% chance in total. Reaching 80 digits would take about 4 GPU-years, for about a 21% chance.

So there's no fixed time in which a 4090 finds a divisor of \(2^{1619}-1\). Each curve is quick, but each one succeeds only if the divisor has the right special form. Most of the probability lies with divisors of 100 digits or more, which ECM is unlikely to reach at all. A 4090 could spend years on it and still find nothing.

If you'd like an actual timed run that ends with a factor found, I can do that on my CPU for a smaller Mersenne number whose factor is known. Then I can scale that time to a 4090.

## 19. Goh Han (Friday, Dec 25, 2026, 1:56 AM (UTC+8))

I've created a GitHub repository: https://github.com/nahiphog/MersenneCandidateFactors

Push the current page you have here, and also push all the relevant discussion we have in this app over there.

**Mersenne primes:**

I'll check the repository and how I can push to it, then add the MERSENNE WATCH page and a write-up of our discussion.
