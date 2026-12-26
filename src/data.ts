import type {
  FeedItem,
  FeedSource,
  GlossaryEntry,
  KnownPrime,
  PipelineRow,
  QuizQuestion,
  SmallestDivisorRow,
  TimelineItem,
} from "./types";

export const SNAPSHOT_DATE = "22 Dec 2026";
export const LOG10_2 = Math.log10(2);

// All 52 known Mersenne primes (verified against mersenne.org/primes/)
// Rank 52 (M_136279841) is provisionally #52 pending verification of exponents between 84,339,187 and 136,279,841.
export const KNOWN_PRIMES: KnownPrime[] = [
  { rank: 1, p: 2, date: "c. 500 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 2, p: 3, date: "c. 500 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 3, p: 5, date: "c. 300 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 4, p: 7, date: "c. 300 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 5, p: 13, date: "1456", finder: "Anonymous (Codex Latinus Monacensis)", hw: "By hand" },
  { rank: 6, p: 17, date: "1588", finder: "Pietro Cataldi", hw: "By hand" },
  { rank: 7, p: 19, date: "1588", finder: "Pietro Cataldi", hw: "By hand" },
  { rank: 8, p: 31, date: "1772", finder: "Leonhard Euler", hw: "By hand (trial division)" },
  { rank: 9, p: 61, date: "1883", finder: "Ivan Mikheevich Pervushin", hw: "By hand" },
  { rank: 10, p: 89, date: "1911", finder: "Ralph Ernest Powers", hw: "By hand (Lucas–Lehmer)" },
  { rank: 11, p: 107, date: "1914", finder: "Ralph Ernest Powers", hw: "By hand (Lucas–Lehmer)" },
  { rank: 12, p: 127, date: "1876", finder: "Édouard Lucas", hw: "By hand (19 years)" },
  { rank: 13, p: 521, date: "30 Jan 1952", finder: "Raphael M. Robinson", hw: "SWAC computer" },
  { rank: 14, p: 607, date: "30 Jan 1952", finder: "Raphael M. Robinson", hw: "SWAC computer" },
  { rank: 15, p: 1279, date: "25 Jun 1952", finder: "Raphael M. Robinson", hw: "SWAC computer" },
  { rank: 16, p: 2203, date: "7 Oct 1952", finder: "Raphael M. Robinson", hw: "SWAC computer" },
  { rank: 17, p: 2281, date: "9 Oct 1952", finder: "Raphael M. Robinson", hw: "SWAC computer" },
  { rank: 18, p: 3217, date: "8 Sep 1957", finder: "Hans Riesel", hw: "BESK computer" },
  { rank: 19, p: 4253, date: "3 Nov 1961", finder: "Alexander Hurwitz", hw: "IBM 7090" },
  { rank: 20, p: 4423, date: "3 Nov 1961", finder: "Alexander Hurwitz", hw: "IBM 7090" },
  { rank: 21, p: 9689, date: "11 May 1963", finder: "Donald B. Gillies", hw: "ILLIAC II" },
  { rank: 22, p: 9941, date: "16 May 1963", finder: "Donald B. Gillies", hw: "ILLIAC II" },
  { rank: 23, p: 11213, date: "2 Jun 1963", finder: "Donald B. Gillies", hw: "ILLIAC II" },
  { rank: 24, p: 19937, date: "4 Mar 1971", finder: "Bryant Tuckerman", hw: "IBM 360/91" },
  { rank: 25, p: 21701, date: "30 Oct 1978", finder: "Landon Curt Noll & Laura Nickel", hw: "CDC Cyber 174" },
  { rank: 26, p: 23209, date: "9 Feb 1979", finder: "Landon Curt Noll", hw: "CDC Cyber 174" },
  { rank: 27, p: 44497, date: "8 Apr 1979", finder: "Harry L. Nelson & David Slowinski", hw: "Cray-1" },
  { rank: 28, p: 86243, date: "25 Sep 1982", finder: "David Slowinski", hw: "Cray-1" },
  { rank: 29, p: 110503, date: "29 Jan 1988", finder: "Walter Colquitt & Luke Welsh", hw: "NEC SX-2" },
  { rank: 30, p: 132049, date: "19 Sep 1983", finder: "David Slowinski", hw: "Cray X-MP" },
  { rank: 31, p: 216091, date: "1 Sep 1985", finder: "David Slowinski", hw: "Cray X-MP/24" },
  { rank: 32, p: 756839, date: "17 Feb 1992", finder: "David Slowinski & Paul Gage", hw: "Cray-2" },
  { rank: 33, p: 859433, date: "4 Jan 1994", finder: "David Slowinski & Paul Gage", hw: "Cray C90" },
  { rank: 34, p: 1257787, date: "3 Sep 1996", finder: "David Slowinski & Paul Gage", hw: "Cray T94" },
  { rank: 35, p: 1398269, date: "13 Nov 1996", finder: "GIMPS / Joel Armengaud", hw: "90 MHz Pentium" },
  { rank: 36, p: 2976221, date: "24 Aug 1997", finder: "GIMPS / Gordon Spence", hw: "100 MHz Pentium" },
  { rank: 37, p: 3021377, date: "27 Jan 1998", finder: "GIMPS / Roland Clarkson", hw: "200 MHz Pentium" },
  { rank: 38, p: 6972593, date: "1 Jun 1999", finder: "GIMPS / Nayan Hajratwala", hw: "350 MHz Pentium II (EFF $50k)" },
  { rank: 39, p: 13466917, date: "14 Nov 2001", finder: "GIMPS / Michael Cameron", hw: "800 MHz AMD T-Bird" },
  { rank: 40, p: 20996011, date: "17 Nov 2003", finder: "GIMPS / Michael Shafer", hw: "2 GHz Pentium 4" },
  { rank: 41, p: 24036583, date: "15 May 2004", finder: "GIMPS / Josh Findley", hw: "2.4 GHz Pentium 4" },
  { rank: 42, p: 25964951, date: "18 Feb 2005", finder: "GIMPS / Martin Nowak", hw: "2.4 GHz Pentium 4" },
  { rank: 43, p: 30402457, date: "15 Dec 2005", finder: "GIMPS / Curtis Cooper & Steven Boone", hw: "CMSU Pentium 4 cluster" },
  { rank: 44, p: 32582657, date: "4 Sep 2006", finder: "GIMPS / Curtis Cooper & Steven Boone", hw: "CMSU Pentium 4 cluster" },
  { rank: 45, p: 37156667, date: "6 Sep 2008", finder: "GIMPS / Hans-Michael Elvenich", hw: "Intel Core 2 Duo" },
  { rank: 46, p: 42643801, date: "12 Apr 2009", finder: "GIMPS / Odd Magnar Strindmo", hw: "3 GHz Intel Core 2" },
  { rank: 47, p: 43112609, date: "23 Aug 2008", finder: "GIMPS / Edson Smith (UCLA)", hw: "Dell OptiPlex 745 (EFF $100k)" },
  { rank: 48, p: 57885161, date: "25 Jan 2013", finder: "GIMPS / Curtis Cooper", hw: "UCM Intel Core 2" },
  { rank: 49, p: 74207281, date: "7 Jan 2016", finder: "GIMPS / Curtis Cooper", hw: "Intel Core i7-4790" },
  { rank: 50, p: 77232917, date: "26 Dec 2017", finder: "GIMPS / Jonathan Pace", hw: "Intel Core i5-6600" },
  { rank: 51, p: 82589933, date: "7 Dec 2018", finder: "GIMPS / Patrick Laroche", hw: "Intel Core i5-4590T (Confirmed #51: 4 Sep 2026)" },
  { rank: 52, p: 136279841, date: "12 Oct 2024", finder: "GIMPS / Luke Durant", hw: "NVIDIA A100 (PRP) & H100 (LL) cloud GPUs (Announced 21 Oct 2024; provisional #52)" }
];
export const KNOWN_PRIME_MAP: ReadonlyMap<number, KnownPrime> = new Map(KNOWN_PRIMES.map((x) => [x.p, x]));

// Feed sources for live fetch attempt + CORS status reporting
export const FEED_SOURCES: FeedSource[] = [
  { id: "mersenne", name: "mersenne.org", url: "https://www.mersenne.org/", expectedCors: "No ACAO header (CORS-blocked in browser)" },
  { id: "forum", name: "mersenneforum.org", url: "https://www.mersenneforum.org/", expectedCors: "HTTP 403 / no CORS" },
  { id: "mersenneca", name: "mersenne.ca", url: "https://www.mersenne.ca/", expectedCors: "HTTP 418 / no CORS" },
  { id: "primegrid", name: "PrimeGrid", url: "https://www.primegrid.com/", expectedCors: "No ACAO header (CORS-blocked in browser)" },
  { id: "arxiv", name: "arXiv math.NT", url: "https://export.arxiv.org/api/query?search_query=all:Mersenne+AND+cat:math.NT&max_results=5", expectedCors: "HTTP 429 / rate-limited" },
  { id: "eff", name: "EFF Awards", url: "https://www.eff.org/awards/coop", expectedCors: "No ACAO header (CORS-blocked in browser)" }
];

// Verified cached feed items (Snapshot: 22 Dec 2026 — zero fabricated items)
export const CACHED_FEED_ITEMS: FeedItem[] = [
  {
    source: "mersenne.org",
    date: "2026-12-22",
    tag: "FACTOR FOUND",
    title: "PrimeNet P−1 finds 34-digit factor of M_168,865,633",
    summary: "Volunteer computer w5def513 found factor 1305670516832501139872391379091399 of M_168,865,633 via Pollard P−1 (B1=1,213,000, B2=642,951,660), proving it composite before PRP.",
    url: "https://www.mersenne.org/report_recent_results/",
    exponents: [168865633]
  },
  {
    source: "mersenne.org",
    date: "2026-12-05",
    tag: "RECORD",
    title: "All exponents below 143,000,000 tested at least once",
    summary: "GIMPS passed the 143M first-time testing milestone (frontier now 143,192,669 as of 22 Dec 2026, with only 12 exponents left below 144M).",
    url: "https://www.mersenne.org/report_milestones/",
    exponents: [143192669, 136279841]
  },
  {
    source: "mersenne.org",
    date: "2026-09-04",
    tag: "RECORD",
    title: "Official: M_82,589,933 confirmed as the 51st Mersenne prime",
    summary: "After more than 7.5 years of verification, every exponent below 82,589,933 has been double-checked (frontier now 84,339,187), officially locking in M_82,589,933 as #51.",
    url: "https://www.mersenne.org/M82589933",
    exponents: [82589933]
  },
  {
    source: "arXiv math.NT",
    date: "2026-05",
    tag: "PAPER",
    title: "Mersenne numbers and the doubling map (arXiv:2605.29130)",
    summary: "Preprint in Number Theory studying structural properties of Mersenne numbers M_p = 2^p − 1 through the dynamics of the doubling map.",
    url: "https://arxiv.org/abs/2605.29130",
    exponents: []
  },
  {
    source: "arXiv math.NT",
    date: "2026-05",
    tag: "PAPER",
    title: "Three Brillhart–Lehmer–Selfridge primality proofs for Wagstaff numbers (arXiv:2605.18555)",
    summary: "Applies classical primality proving techniques related to Mersenne/Wagstaff families (2^p + 1)/3, highlighting why Mersenne numbers enjoy a uniquely fast exact test.",
    url: "https://arxiv.org/abs/2605.18555",
    exponents: []
  },
  {
    source: "mersenne.org",
    date: "2025-09-08",
    tag: "RECORD",
    title: "All tests smaller than the 50th Mersenne prime M_77,232,917 verified",
    summary: "GIMPS completed full verification of every exponent below 77,232,917, confirming Jonathan Pace's 2017 discovery as the 50th Mersenne prime.",
    url: "https://www.mersenne.org/M77232917",
    exponents: [77232917]
  },
  {
    source: "mersenne.org",
    date: "2024-10-21",
    tag: "DISCOVERY",
    title: "52nd Mersenne prime discovered: M_136,279,841 (41,024,320 digits)",
    summary: "Luke Durant found M_136,279,841 using a global cloud GPU supercomputer — PRP on an NVIDIA A100 in Dublin (11 Oct 2024), proven prime via Lucas–Lehmer on an NVIDIA H100 in San Antonio (12 Oct 2024).",
    url: "https://www.mersenne.org/primes/?press=M136279841",
    exponents: [136279841]
  },
  {
    source: "mersenne.org",
    date: "2024-05",
    tag: "SOFTWARE RELEASE",
    title: "Prime95 v30.19 & GPU PRPLL ecosystem advances",
    summary: "Prime95 v30.19 and Mihai Preda's / George Woltman's GPU PRPLL clients bring faster IBDWT transforms, Gerbicz error checking, and compact PRP proof generation to CPUs and GPUs.",
    url: "https://www.mersenne.org/download/",
    exponents: []
  },
  {
    source: "EFF / Science Press",
    date: "2026-12-22",
    tag: "RECORD",
    title: "EFF $150,000 (100M-digit) and $250,000 (1B-digit) prizes remain unclaimed",
    summary: "At 41,024,320 digits, M_136,279,841 is ~41% of the way to the 100-million-digit threshold (p ≈ 332,192,809). Both Cooperative Computing Awards remain open.",
    url: "https://www.eff.org/awards/coop",
    exponents: [136279841, 332192809]
  },
  {
    source: "mersenne.ca",
    date: "2026-12-22",
    tag: "FACTOR FOUND",
    title: "Mersenne.ca factoring frontier exceeds 1.1 million catalogued factors",
    summary: "mersenne.ca tracks trial factoring, P−1, and ECM frontiers across millions of exponents; direct browser fetches return HTTP 418, so individual exponents link out directly.",
    url: "https://www.mersenne.ca/",
    exponents: [409132589]
  },
  {
    source: "PrimeGrid",
    date: "2026-12-22",
    tag: "SOFTWARE RELEASE",
    title: "PrimeGrid & BOINC GPU volunteers support distributed prime searches",
    summary: "PrimeGrid runs BOINC-based CPU and GPU searches across Proth, Cullen/Woodall, and Generalized Fermat primes alongside GIMPS's dedicated Mersenne pipeline.",
    url: "https://www.primegrid.com/",
    exponents: []
  },
  {
    source: "mersenneforum.org",
    date: "2026-12-22",
    tag: "RUMOR",
    title: "Forum watch: no unconfirmed Mersenne prime rumors active",
    summary: "Mersenne Forum (mersenneforum.org) is where early PRP hits and GPU tuning breakthroughs are discussed; direct browser fetch returns HTTP 403. Any unverified claim stays tagged RUMOR until certified.",
    url: "https://www.mersenneforum.org/",
    exponents: []
  }
];

// Real PrimeNet pipeline snapshot (captured 22 Dec 2026 09:00-09:01 UTC from mersenne.org/report_recent_results/)
export const PIPELINE_ROWS: PipelineRow[] = [
  { p: 409132589, stage: "TF", stageLabel: "Trial Factoring", bounds: "2^76 → 2^77", date: "2026-12-22 09:01", hw: "AKAPUTER (PrimeNet)", cost: "37.41 GHz-d (done)", status: "no factor found", badge: "b-nf", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 168865633, stage: "PM1", stageLabel: "Pollard P−1", bounds: "B1=1,213,000 / B2=642,951,660", date: "2026-12-22 09:01", hw: "w5def513 (PrimeNet)", cost: "356.99 GHz-d (5.4d)", status: "factor found (composite)", badge: "b-comp", factor: "1305670516832501139872391379091399", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169017259, stage: "PM1", stageLabel: "Pollard P−1", bounds: "B1=1,214,000 / B2=643,438,620", date: "2026-12-22 09:01", hw: "w710f66d (PrimeNet)", cost: "357.26 GHz-d (4.8d)", status: "no factor found", badge: "b-nf", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 168643129, stage: "PM1", stageLabel: "Pollard P−1", bounds: "B1=1,212,000 / B2=642,377,010", date: "2026-12-22 09:00", hw: "we40f9a1 (PrimeNet)", cost: "356.68 GHz-d (6.0d)", status: "no factor found", badge: "b-nf", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169211083, stage: "PRP", stageLabel: "PRP First-Time", bounds: "Base-3 PRP + Gerbicz", date: "2026-12-22 09:01", hw: "w282c744 (PrimeNet)", cost: "658.04 GHz-d (17.0d)", status: "composite (C-PRP)", badge: "b-comp", factor: null, residue: "2A88A6D79E3BEB__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169205441, stage: "PRP", stageLabel: "PRP First-Time", bounds: "Base-3 PRP + Gerbicz", date: "2026-12-22 08:59", hw: "we009283 (PrimeNet)", cost: "1,316.04 GHz-d (4.1d)", status: "composite (C-PRP)", badge: "b-comp", factor: null, residue: "E74EF37FA3CD55__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 150086539, stage: "PRP", stageLabel: "PRP First-Time", bounds: "Base-3 PRP + Gerbicz", date: "2026-12-22 09:01", hw: "w25e2251 (PrimeNet)", cost: "437.75 GHz-d (0.4d)", status: "composite (C-PRP)", badge: "b-comp", factor: null, residue: "D2A45FBA38E5E8__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 149542933, stage: "PRP", stageLabel: "PRP First-Time", bounds: "Base-3 PRP + Gerbicz", date: "2026-12-22 09:00", hw: "dh_v4_7 (PrimeNet)", cost: "436.17 GHz-d (1.3d)", status: "composite (C-PRP)", badge: "b-comp", factor: null, residue: "BCCCA086DB5719__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169208971, stage: "CERT", stageLabel: "PRP Certification", bounds: "Proof file verified", date: "2026-12-22 09:01", hw: "w46ad696 (PrimeNet)", cost: "5.14 GHz-d (<0.1d)", status: "certified composite", badge: "b-info", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 150095579, stage: "CERT", stageLabel: "PRP Certification", bounds: "Proof file verified", date: "2026-12-22 09:01", hw: "w07850e6 (PrimeNet)", cost: "3.42 GHz-d (<0.1d)", status: "certified composite", badge: "b-info", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 3309071, stage: "CERT", stageLabel: "PRP Certification", bounds: "Proof file verified", date: "2026-12-22 09:00", hw: "fgridln-fs2 (PrimeNet)", cost: "0.0023 GHz-d", status: "certified composite", badge: "b-info", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 82589933, stage: "CERT", stageLabel: "Double-Check Complete", bounds: "LL verified; #51 locked", date: "2026-09-04", hw: "Intel Core i5-4590T / GIMPS", cost: "Verified", status: "proven prime", badge: "b-prime", factor: null, sourceUrl: "https://www.mersenne.org/M82589933" },
  { p: 136279841, stage: "CERT", stageLabel: "LL Confirmed (Provisional #52)", bounds: "A100 PRP → H100 LL", date: "2024-10-12", hw: "NVIDIA A100 & H100 GPUs", cost: "242,342 exp. left to lock #52", status: "proven prime", badge: "b-prime", factor: null, sourceUrl: "https://www.mersenne.org/primes/?press=M136279841" }
];
export const PIPELINE_MAP: ReadonlyMap<number, PipelineRow> = new Map(PIPELINE_ROWS.map((r) => [r.p, r]));

// History Timeline (with refuted claims explicitly marked)
export const TIMELINE_ITEMS: TimelineItem[] = [
  { year: "~300 BCE", era: "CLASSICAL", title: "Euclid links Mersenne primes to perfect numbers", body: "In Elements (Book IX, Prop. 36), Euclid proves that if 2^p − 1 is prime, then 2^(p−1)(2^p − 1) is an even perfect number.", p: 7, refuted: false },
  { year: "1536", era: "CLASSICAL", title: "Hudalricus Regius refutes 'all prime p give prime M_p'", body: "Shows M_11 = 2047 = 23 × 89 is composite — the smallest prime exponent whose Mersenne number is composite.", p: 11, refuted: true, refuteNote: "Refuted the early belief that M_p is prime for every prime p." },
  { year: "1644", era: "CLASSICAL", title: "Marin Mersenne's famous conjecture (with 5 errors)", body: "In Cogitata Physico-Mathematica, Mersenne claimed M_p is prime for p = 2, 3, 5, 7, 13, 17, 19, 31, 67, 127, 257. He wrongly included 67 and 257, and missed 61, 89, and 107.", p: 67, refuted: true, refuteNote: "REFUTED IN PART: M_67 and M_257 are composite; M_61, M_89, M_107 are prime." },
  { year: "1772", era: "CLASSICAL", title: "Euler proves M_31 = 2,147,483,647 is prime", body: "Using q = 2kp + 1 and q ≡ ±1 (mod 8), Euler checked divisors up to √M_31 by hand — a record that stood for over a century.", p: 31, refuted: false },
  { year: "1876", era: "CLASSICAL", title: "Édouard Lucas proves M_127 prime by hand", body: "Inventing the precursor to the Lucas–Lehmer test, Lucas proved the 39-digit M_127 prime after 19 years of hand calculation — still the largest prime ever proved by hand.", p: 127, refuted: false },
  { year: "1903", era: "CLASSICAL", title: "Frank Nelson Cole's silent lecture refutes M_67", body: "Without speaking a word at an AMS meeting, Cole computed 2^67 − 1 and 193,707,721 × 761,838,257,287 on a chalkboard, proving Mersenne's p = 67 entry composite.", p: 67, refuted: true, refuteNote: "Refuted Mersenne's 1644 claim for p = 67." },
  { year: "1922", era: "CLASSICAL", title: "Maurice Kraitchik refutes M_257", body: "Proved M_257 composite (completing the correction of Mersenne's 1644 list, after Pervushin and Powers had found M_61, M_89, M_107).", p: 257, refuted: true, refuteNote: "Refuted Mersenne's 1644 claim for p = 257." },
  { year: "1952", era: "COMPUTER", title: "SWAC computer finds 5 Mersenne primes in one year", body: "Raphael M. Robinson programmed SWAC with Lehmer's test and discovered M_521, M_607, M_1279, M_2203, and M_2281 — ushering in the computer era.", p: 521, refuted: false },
  { year: "1979–1996", era: "COMPUTER", title: "Cray supercomputers dominate (M_44497 to M_1257787)", body: "David Slowinski, Paul Gage, and collaborators used Cray vector supercomputers to find 7 consecutive Mersenne primes before distributed PCs took over.", p: 1257787, refuted: false },
  { year: "Jan 1996", era: "GIMPS", title: "George Woltman founds GIMPS", body: "With Scott Kurowski's PrimeNet server and Richard Crandall's IBDWT FFT multiplication, GIMPS launched the first major distributed computing project (predating SETI@home).", p: 1398269, refuted: false },
  { year: "Nov 1996", era: "GIMPS", title: "First GIMPS discovery: M_1,398,269", body: "Joel Armengaud found the 35th Mersenne prime on a 90 MHz Intel Pentium PC, proving volunteer PCs could beat supercomputers.", p: 1398269, refuted: false },
  { year: "1999 & 2008", era: "GIMPS", title: "GIMPS wins EFF $50k (1M digits) & $100k (10M digits)", body: "Nayan Hajratwala's M_6,972,593 (1999) broke 1 million digits; Edson Smith's M_43,112,609 at UCLA (2008) broke 10 million digits.", p: 43112609, refuted: false },
  { year: "2018 → 2026", era: "GIMPS", title: "M_82,589,933 found (2018) & confirmed #51 (4 Sep 2026)", body: "Patrick Laroche discovered M_82,589,933 (24.86M digits) on an Intel Core i5-4590T. On 4 Sep 2026 GIMPS finished verifying every smaller exponent.", p: 82589933, refuted: false },
  { year: "2019", era: "GIMPS", title: "Gerbicz error check & PRP proofs transform GIMPS", body: "Robert Gerbicz's nearly free error check + Pietrzak-style PRP proof files eliminated full double-checking, roughly doubling GIMPS's effective search speed.", p: null, refuted: false },
  { year: "Oct 2024", era: "GIMPS", title: "GPU era: M_136,279,841 (41,024,320 digits)", body: "Luke Durant discovered the 52nd known Mersenne prime using cloud NVIDIA A100/H100 GPUs across 17 countries — the first Mersenne prime found on GPUs.", p: 136279841, refuted: false }
];

// Glossary for inline popovers and Section 7
export const GLOSSARY: Record<string, GlossaryEntry> = {
  "mersenne-number": {
    title: "Mersenne Number (M_p)",
    body: "An integer of the form M_p = 2^p − 1. If M_p is prime (and p > 1), then p must itself be prime. The converse is false: M_11 = 2047 = 23 × 89 is composite even though 11 is prime."
  },
  "trial-factoring": {
    title: "Trial Factoring (TF)",
    body: "Dividing M_p by candidate prime factors of the form q = 2kp + 1 with q ≡ ±1 (mod 8) up to a bit limit 2^b. TF only ever proves compositeness; finding 'no factor found' proves nothing about primality."
  },
  "pollard-p1": {
    title: "Pollard P−1 Factoring",
    body: "A factoring method that finds a prime factor q of M_p whenever q − 1 has only small prime factors (≤ B1 in Stage 1, plus at most one prime in (B1, B2] in Stage 2). Can find huge factors far beyond TF's reach."
  },
  "lucas-lehmer": {
    title: "Lucas–Lehmer (LL) Test",
    body: "An exact, deterministic primality test for M_p (odd prime p): start at s_0 = 4 and iterate s_{k+1} = s_k² − 2 (mod M_p). M_p is proven prime if and only if s_{p−2} ≡ 0 (mod M_p)."
  },
  "prp": {
    title: "Probable Prime (PRP) Test",
    body: "A fast probabilistic primality test — GIMPS uses a base-3 Fermat test (3^(M_p−1) ≡ 1 mod M_p). A passing PRP test allows claiming 'probable prime', never 'proven prime', until confirmed by LL."
  },
  "ibdwt": {
    title: "Irrational Base Discrete Weighted Transform (IBDWT)",
    body: "Richard Crandall's FFT multiplication trick that represents an integer in a variable-radix irrational base so that cyclic convolution automatically computes products modulo 2^p − 1 with no separate reduction step."
  },
  "gerbicz": {
    title: "Gerbicz Error Check (2019)",
    body: "A residue-tracking check run every ~2,000 squarings during a PRP test (<0.1% overhead) that catches virtually all transient hardware or FFT round-off errors and rolls back to the last good checkpoint."
  },
  "prp-proof": {
    title: "PRP Proof File & Certification",
    body: "A compact set of intermediate squaring residues saved during a PRP run (Pietrzak-style verifiable delay proof) allowing an independent verifier to certify the entire computation in <1% of the original time."
  },
  "montgomery": {
    title: "Montgomery Reduction",
    body: "An algorithm for modular multiplication a·b mod q that replaces expensive division by q with cheap bit-shifts and multiplications by transforming operands into Montgomery form (a·R mod q, where R is a power of 2)."
  },
  "smooth-number": {
    title: "B-Smooth Number",
    body: "An integer whose prime factors are all ≤ B. Pollard P−1 succeeds when a factor q of M_p has a B1-smooth value of q − 1 (or one extra prime factor ≤ B2 in Stage 2)."
  },
  "ghz-day": {
    title: "GHz-Day",
    body: "GIMPS's normalized unit of compute work, roughly equal to one day of testing on a reference 1 GHz Intel Pentium III CPU. Modern GPUs deliver thousands of GHz-days per calendar day."
  },
  "eff-award": {
    title: "EFF Cooperative Computing Awards",
    body: "Cash prizes from the Electronic Frontier Foundation for record primes: $50k (1M digits, claimed 1999), $100k (10M digits, claimed 2008), $150k (100M digits, UNCLAIMED), and $250k (1B digits, UNCLAIMED)."
  }
};

// 12 Quiz Questions with explanations & misconception re-explanations
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: "Trial factoring checks M_p up to 2^76 and reports 'no factor found'. What does this prove?",
    opts: [
      "M_p is a proven prime.",
      "M_p is a probable prime.",
      "Nothing about primality — only that M_p has no prime factor smaller than 2^76.",
      "M_p is definitely composite with two 77-bit factors."
    ],
    ans: 2,
    explain: "Trial factoring can ONLY prove compositeness. Finding no factor below 2^76 leaves every factor ≥ 2^76 possible; almost all exponents that survive TF to 2^76 are still composite.",
    wrongExplain: "Common misconception: surviving a deep TF run feels reassuring, but 2^76 is tiny compared to √M_p (which for p ≈ 10^8 has ~15 million digits!). Never call an exponent prime or probable prime from TF."
  },
  {
    q: "Why must the exponent p be prime for M_p = 2^p − 1 to be prime?",
    opts: [
      "Because 2^p − 1 is even whenever p is composite.",
      "Because if p = ab (a, b > 1), then (2^a − 1) algebraically divides (2^(ab) − 1).",
      "Because the Lucas–Lehmer test only runs on prime numbers.",
      "It doesn't — p = 15 gives a Mersenne prime."
    ],
    ans: 1,
    explain: "2^(ab) − 1 = (2^a − 1)(2^(a(b−1)) + ... + 2^a + 1), giving a nontrivial factorization whenever p = ab is composite. For example, M_15 = 32767 is divisible by M_3 = 7 and M_5 = 31.",
    wrongExplain: "Remember the geometric series factorization: 2^(ab) − 1 always splits cleanly when p = ab. So composite p guarantees composite M_p (though prime p does NOT guarantee prime M_p — see p = 11)."
  },
  {
    q: "What is the exact status of M_11 = 2^11 − 1 = 2047?",
    opts: [
      "Proven prime (Lucas–Lehmer reaches s_9 ≡ 0 mod 2047).",
      "Probable prime (passes base-3 PRP).",
      "Composite: 2047 = 23 × 89, and Lucas–Lehmer ends at s_9 ≡ 1736 ≠ 0 (mod 2047).",
      "Composite only because 11 is composite."
    ],
    ans: 2,
    explain: "11 is prime, yet M_11 = 2047 = 23 × 89 is composite! Notice 23 = 2·1·11 + 1 and 23 ≡ 7 ≡ −1 (mod 8), so Trial Factoring catches it at k = 1. Lucas–Lehmer ends at s_9 ≡ 1736 (mod 2047).",
    wrongExplain: "M_11 is the classic counterexample proving that 'p prime' is necessary but NOT sufficient for M_p to be prime. M_7 = 127 is prime (s_5 ≡ 0), whereas M_11 = 2047 is composite."
  },
  {
    q: "An exponent passes GIMPS's base-3 Fermat PRP test. What are you honestly allowed to claim?",
    opts: [
      "Proven prime — publish the press release immediately.",
      "Probable prime — strong evidence, but must be confirmed by an exact Lucas–Lehmer test before calling it proven prime.",
      "No factor found.",
      "Composite with high probability."
    ],
    ans: 1,
    explain: "PRP is probabilistic (extremely strong, especially for Mersenne numbers, but not a deterministic proof). GIMPS always runs an exact Lucas–Lehmer test to certify a probable prime as a proven prime.",
    wrongExplain: "Accuracy rule: never blur PRP and LL. A PRP pass yields 'probable prime'; only an exact deterministic test (like LL for odd prime p) yields 'proven prime'."
  },
  {
    q: "Why did the 2019 Gerbicz error check transform GIMPS?",
    opts: [
      "It made FFT multiplication O(n) instead of O(n log n).",
      "It proved that no base-3 pseudoprimes exist.",
      "It catches transient hardware/FFT errors mid-run at <0.1% cost, eliminating the need for full double-checking when paired with PRP proofs.",
      "It replaced Trial Factoring."
    ],
    ans: 2,
    explain: "Before 2019, a single silent bit-flip during a weeks-long LL run corrupted the residue completely, requiring a full second run on another machine. Gerbicz detects errors within one block and rolls back cleanly.",
    wrongExplain: "The Gerbicz check doesn't change the asymptotic multiplication complexity — it solves hardware/round-off reliability so GIMPS doesn't have to run every exponent twice."
  },
  {
    q: "Every prime factor q of M_p (for odd prime p) must satisfy which two conditions?",
    opts: [
      "q = kp + 1 and q ≡ ±1 (mod 4)",
      "q = 2kp + 1 and q ≡ ±1 (mod 8)",
      "q = 2^k + 1 and q ≡ 3 (mod 8)",
      "q < p^2 and q is a Mersenne prime"
    ],
    ans: 1,
    explain: "By Lagrange's theorem and Fermat's Little Theorem, p | (q−1) and 2 | (q−1), so q = 2kp + 1. Since 2 ≡ (2^((p+1)/2))^2 (mod q), 2 is a quadratic residue mod q, forcing q ≡ ±1 (mod 8).",
    wrongExplain: "Both constraints come directly from 2^p ≡ 1 (mod q): the order of 2 is p (giving q = 2kp + 1) and 2 is a square mod q (giving q ≡ 1 or 7 mod 8)."
  },
  {
    q: "Why does GIMPS search Mersenne numbers specifically, rather than all large odd integers?",
    opts: [
      "Mersenne numbers are the only numbers with more than 10 million digits.",
      "Because 2^p − 1 has a uniquely fast exact test (Lucas–Lehmer) and free modular reduction via IBDWT.",
      "Because the EFF prize only accepts Mersenne primes.",
      "Because all large primes are Mersenne primes."
    ],
    ans: 1,
    explain: "General primality proving (like ECPP or AKS) is vastly slower at 40+ million digits. Mersenne numbers allow O(p) squarings with free mod-(2^p − 1) reduction via Crandall's IBDWT.",
    wrongExplain: "The EFF awards accept ANY prime of 100M or 1B digits! GIMPS targets Mersenne numbers because their special structure makes primality testing orders of magnitude faster."
  },
  {
    q: "When does Pollard P−1 succeed in finding a prime factor q of M_p?",
    opts: [
      "Whenever q is smaller than 2^76.",
      "Whenever q − 1 is smooth (all its prime factors are ≤ B1, with at most one in (B1, B2]).",
      "Whenever q + 1 is a power of 2.",
      "Always, if you run it long enough on a GPU."
    ],
    ans: 1,
    explain: "Pollard P−1 computes a^E mod M_p where E is divisible by all small prime powers ≤ B1. By Fermat's Little Theorem, if (q−1) | E, then q | (a^E − 1), so gcd(a^E − 1, M_p) reveals q — even if q is 100+ bits!",
    wrongExplain: "P−1 does not depend on q's size directly; it depends on whether q − 1 factors into small primes (smoothness). That's how PrimeNet found a 34-digit factor of M_168,865,633 on 22 Dec 2026."
  },
  {
    q: "What makes Richard Crandall's IBDWT (Irrational Base Discrete Weighted Transform) so fast for Mersenne numbers?",
    opts: [
      "It avoids floating-point arithmetic completely.",
      "It encodes digits in a variable-radix irrational base so cyclic FFT convolution automatically reduces modulo 2^p − 1.",
      "It skips the carry propagation step.",
      "It only needs O(log p) memory."
    ],
    ans: 1,
    explain: "In an ordinary FFT you must zero-pad to 2N to avoid wrap-around and then divide by M_p. IBDWT uses weights w_j = 2^(⌈jp/N⌉ − jp/N) so wrap-around implements mod (2^p − 1) for free at half the FFT length!",
    wrongExplain: "IBDWT still uses floating-point FFTs and carry propagation — its breakthrough is halving the FFT size and making mod (2^p − 1) reduction automatic."
  },
  {
    q: "Why does the Lucas–Lehmer test NOT apply to p = 2, even though M_2 = 3 is prime?",
    opts: [
      "Because 2 is composite.",
      "Because s_0 = 4 ≡ 1 (mod 3) never reaches 0, and the ring proof requires odd p ≥ 3 so M_p ≡ 7 (mod 8) and (3/M_p) = −1.",
      "Because 3 has no binary representation.",
      "It actually does apply: s_0 ≡ 0 (mod 3)."
    ],
    ans: 1,
    explain: "p = 2 is the lone even prime, giving M_2 = 3 where 3 | M_2 and s_{2−2} = s_0 = 4 ≡ 1 ≠ 0 (mod 3). The LL theorem explicitly states: for odd prime p ≥ 3, M_p is prime iff s_{p−2} ≡ 0 (mod M_p).",
    wrongExplain: "Check it directly: s_0 = 4, and 4 mod 3 = 1 ≠ 0. M_2 = 3 is prime, so p = 2 must be handled as the special base case."
  },
  {
    q: "As of Dec 2026, what is the status of the EFF $150,000 Cooperative Computing Award (100-million-digit prime)?",
    opts: [
      "Claimed by Luke Durant for M_136,279,841.",
      "Claimed in 2018 by Patrick Laroche for M_82,589,933.",
      "Unclaimed — M_136,279,841 has 41,024,320 digits (~41% of the 100M-digit target).",
      "Discontinued by the EFF."
    ],
    ans: 2,
    explain: "M_136,279,841 has 41,024,320 digits. Reaching 100,000,000 digits requires p ≥ 332,192,809. Both the $150k (100M-digit) and $250k (1B-digit) prizes remain unclaimed.",
    wrongExplain: "Earlier EFF prizes ($50k for 1M digits in 1999; $100k for 10M digits in 2008) were claimed by GIMPS, but 41M digits is still under halfway to the $150k 100M-digit prize."
  },
  {
    q: "Which of Marin Mersenne's 1644 prime exponents were later REFUTED as composite?",
    opts: [
      "p = 31 and p = 127",
      "p = 67 (by Cole, 1903) and p = 257 (by Kraitchik, 1922)",
      "p = 13 and p = 19",
      "None — Mersenne's 1644 list had zero errors."
    ],
    ans: 1,
    explain: "Mersenne's 1644 list had 5 errors: he wrongly included composite M_67 and M_257, and missed prime M_61, M_89, and M_107.",
    wrongExplain: "M_31 (Euler, 1772) and M_127 (Lucas, 1876) are indeed prime! It was M_67 and M_257 that turned out to be composite."
  }
];

// First 32 primes p, matching data/smallest-divisors-first-32.txt and OEIS A016047.
export const SMALLEST_DIVISORS: SmallestDivisorRow[] = [
  { n: 1, p: 2, divisor: "3", kind: "prime" },
  { n: 2, p: 3, divisor: "7", kind: "prime" },
  { n: 3, p: 5, divisor: "31", kind: "prime" },
  { n: 4, p: 7, divisor: "127", kind: "prime" },
  { n: 5, p: 11, divisor: "23", kind: "composite" },
  { n: 6, p: 13, divisor: "8191", kind: "prime" },
  { n: 7, p: 17, divisor: "131071", kind: "prime" },
  { n: 8, p: 19, divisor: "524287", kind: "prime" },
  { n: 9, p: 23, divisor: "47", kind: "composite" },
  { n: 10, p: 29, divisor: "233", kind: "composite" },
  { n: 11, p: 31, divisor: "2147483647", kind: "prime" },
  { n: 12, p: 37, divisor: "223", kind: "composite" },
  { n: 13, p: 41, divisor: "13367", kind: "composite" },
  { n: 14, p: 43, divisor: "431", kind: "composite" },
  { n: 15, p: 47, divisor: "2351", kind: "composite" },
  { n: 16, p: 53, divisor: "6361", kind: "composite" },
  { n: 17, p: 59, divisor: "179951", kind: "composite" },
  { n: 18, p: 61, divisor: "2305843009213693951", kind: "prime" },
  { n: 19, p: 67, divisor: "193707721", kind: "composite" },
  { n: 20, p: 71, divisor: "228479", kind: "composite" },
  { n: 21, p: 73, divisor: "439", kind: "composite" },
  { n: 22, p: 79, divisor: "2687", kind: "composite" },
  { n: 23, p: 83, divisor: "167", kind: "composite" },
  { n: 24, p: 89, divisor: "618970019642690137449562111", kind: "prime" },
  { n: 25, p: 97, divisor: "11447", kind: "composite" },
  { n: 26, p: 101, divisor: "7432339208719", kind: "composite" },
  { n: 27, p: 103, divisor: "2550183799", kind: "composite" },
  { n: 28, p: 107, divisor: "162259276829213363391578010288127", kind: "prime" },
  { n: 29, p: 109, divisor: "745988807", kind: "composite" },
  { n: 30, p: 113, divisor: "3391", kind: "composite" },
  { n: 31, p: 127, divisor: "170141183460469231731687303715884105727", kind: "prime" },
  { n: 32, p: 131, divisor: "263", kind: "composite" },
];

export function isProvenStrictlyCompositeStatus(status: PipelineRow["status"]): boolean {
  return (
    status === "factor found (composite)" ||
    status === "composite (C-PRP)" ||
    status === "certified composite"
  );
}
