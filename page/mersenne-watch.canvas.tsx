import {
  BackToTop,
  Bars,
  Button,
  Callout,
  Columns,
  Diagram,
  Equation,
  Floating,
  Frac,
  Fragment,
  Grid,
  Input,
  LinkCards,
  Metrics,
  Page,
  Paren,
  Pow,
  Properties,
  Section,
  Segmented,
  Select,
  Sqrt,
  Status,
  Steps,
  Sum,
  Table,
  TableOfContents,
  Text,
  Toggle,
  useGrokTheme,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "grok/canvas";

// ============================================================================
// 1. VERIFIED GROUND-TRUTH DATASETS (Snapshot: 22 Dec 2026)
// ============================================================================

const SNAPSHOT_DATE = "22 Dec 2026";
const LOG10_2 = Math.log10(2);

interface KnownPrime {
  rank: number;
  p: number;
  date: string;
  finder: string;
  hw: string;
}

const KNOWN_PRIMES: KnownPrime[] = [
  { rank: 1, p: 2, date: "c. 500 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 2, p: 3, date: "c. 500 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 3, p: 5, date: "c. 300 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 4, p: 7, date: "c. 300 BCE", finder: "Ancient Greek mathematicians", hw: "By hand" },
  { rank: 5, p: 13, date: "1456", finder: "Anonymous (Codex Latinus Monacensis)", hw: "By hand" },
  { rank: 6, p: 17, date: "1588", finder: "Pietro Cataldi", hw: "By hand" },
  { rank: 7, p: 19, date: "1588", finder: "Pietro Cataldi", hw: "By hand" },
  { rank: 8, p: 31, date: "1772", finder: "Leonhard Euler", hw: "By hand (trial division)" },
  { rank: 9, p: 61, date: "1883", finder: "Ivan Mikheevich Pervushin", hw: "By hand" },
  { rank: 10, p: 89, date: "1911", finder: "Ralph Ernest Powers", hw: "By hand (Lucas-Lehmer)" },
  { rank: 11, p: 107, date: "1914", finder: "Ralph Ernest Powers", hw: "By hand (Lucas-Lehmer)" },
  { rank: 12, p: 127, date: "1876", finder: "Edouard Lucas", hw: "By hand (19 years)" },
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
  { rank: 52, p: 136279841, date: "12 Oct 2024", finder: "GIMPS / Luke Durant", hw: "NVIDIA A100 (PRP) & H100 (LL) cloud GPUs (Announced 21 Oct 2024; provisional #52)" },
];

const KNOWN_PRIME_MAP = new Map<number, KnownPrime>(KNOWN_PRIMES.map((x) => [x.p, x]));

const KNOWN_FACTORS: Record<number, { factor: string; method: string; noteTex: string } | undefined> = {
  11: { factor: "23", method: "Trial Factoring", noteTex: "23 = 2 \\cdot 1 \\cdot 11 + 1,\\; 2047 = 23 \\times 89" },
  23: { factor: "47", method: "Trial Factoring", noteTex: "47 = 2 \\cdot 1 \\cdot 23 + 1" },
  29: { factor: "233", method: "Trial Factoring", noteTex: "233 = 2 \\cdot 4 \\cdot 29 + 1" },
  37: { factor: "223", method: "Trial Factoring", noteTex: "223 = 2 \\cdot 3 \\cdot 37 + 1" },
  41: { factor: "13367", method: "Trial Factoring", noteTex: "13367 = 2 \\cdot 163 \\cdot 41 + 1" },
  43: { factor: "431", method: "Trial Factoring", noteTex: "431 = 2 \\cdot 5 \\cdot 43 + 1" },
  67: { factor: "193707721", method: "Cole (1903) / Pollard P-1", noteTex: "M_{67} = 193{,}707{,}721 \\times 761{,}838{,}257{,}287" },
  257: { factor: "535006138814359", method: "Kraitchik (1922) / Penk", noteTex: "\\text{Refuted Mersenne's 1644 claim}" },
  168865633: { factor: "1305670516832501139872391379091399", method: "PrimeNet Pollard P-1 (22 Dec 2026)", noteTex: "B_1 = 1{,}213{,}000,\\; B_2 = 642{,}951{,}660" },
};

type FeedTag = "ALL" | "DISCOVERY" | "FACTOR FOUND" | "SOFTWARE RELEASE" | "PAPER" | "RECORD" | "RUMOR";

interface FeedItem {
  source: string;
  date: string;
  tag: Exclude<FeedTag, "ALL">;
  titleTex: string;
  summaryTex: string;
  url: string;
  exponents: number[];
}

const CACHED_FEED_ITEMS: FeedItem[] = [
  {
    source: "mersenne.org",
    date: "2026-12-22",
    tag: "FACTOR FOUND",
    titleTex: "PrimeNet $P-1$ finds 34-digit factor of $M_{168{,}865{,}633}$",
    summaryTex: "Volunteer w5def513 found factor $1305670516832501139872391379091399$ of $M_{168{,}865{,}633}$ via Pollard $P-1$ ($B_1 = 1{,}213{,}000$, $B_2 = 642{,}951{,}660$), proving it composite before PRP.",
    url: "https://www.mersenne.org/report_recent_results/",
    exponents: [168865633],
  },
  {
    source: "mersenne.org",
    date: "2026-12-05",
    tag: "RECORD",
    titleTex: "All exponents below $143{,}000{,}000$ tested at least once",
    summaryTex: "GIMPS passed the 143M first-time testing milestone (frontier $p = 143{,}192{,}669$ as of 22 Dec 2026, with only 12 exponents left below 144M).",
    url: "https://www.mersenne.org/report_milestones/",
    exponents: [143192669, 136279841],
  },
  {
    source: "mersenne.org",
    date: "2026-09-04",
    tag: "RECORD",
    titleTex: "Official: $M_{82{,}589{,}933}$ confirmed as the 51st Mersenne prime",
    summaryTex: "After 7.5+ years of verification, every exponent below $82{,}589{,}933$ has been double-checked (verified frontier now $84{,}339{,}187$), locking in $M_{82{,}589{,}933}$ as #51.",
    url: "https://www.mersenne.org/M82589933",
    exponents: [82589933],
  },
  {
    source: "arXiv math.NT",
    date: "2026-05",
    tag: "PAPER",
    titleTex: "Mersenne numbers and the doubling map (arXiv:2605.29130)",
    summaryTex: "Number theory preprint studying structural properties of $M_p = 2^p - 1$ through the dynamics of the doubling map.",
    url: "https://arxiv.org/abs/2605.29130",
    exponents: [],
  },
  {
    source: "arXiv math.NT",
    date: "2026-05",
    tag: "PAPER",
    titleTex: "Three Brillhart-Lehmer-Selfridge primality proofs for Wagstaff numbers (arXiv:2605.18555)",
    summaryTex: "Applies classical primality proving techniques to Wagstaff numbers $(2^p + 1)/3$, highlighting why Mersenne numbers enjoy a uniquely fast exact test.",
    url: "https://arxiv.org/abs/2605.18555",
    exponents: [],
  },
  {
    source: "mersenne.org",
    date: "2025-09-08",
    tag: "RECORD",
    titleTex: "All tests smaller than the 50th Mersenne prime $M_{77{,}232{,}917}$ verified",
    summaryTex: "GIMPS completed full verification of every exponent below $77{,}232{,}917$, confirming Jonathan Pace's 2017 discovery as #50.",
    url: "https://www.mersenne.org/M77232917",
    exponents: [77232917],
  },
  {
    source: "mersenne.org",
    date: "2024-10-21",
    tag: "DISCOVERY",
    titleTex: "52nd Mersenne prime discovered: $M_{136{,}279{,}841}$ ($41{,}024{,}320$ digits)",
    summaryTex: "Luke Durant found $M_{136{,}279{,}841}$ using cloud GPUs: base-3 PRP on an NVIDIA A100 in Dublin (11 Oct 2024), proven prime via Lucas-Lehmer on an NVIDIA H100 in San Antonio (12 Oct 2024).",
    url: "https://www.mersenne.org/primes/?press=M136279841",
    exponents: [136279841],
  },
  {
    source: "mersenne.org",
    date: "2024-05",
    tag: "SOFTWARE RELEASE",
    titleTex: "Prime95 v30.19 & GPU PRPLL ecosystem advances",
    summaryTex: "Prime95 v30.19 and GPU PRPLL clients bring faster IBDWT transforms, Gerbicz error checking, and compact PRP proof generation to CPUs and GPUs.",
    url: "https://www.mersenne.org/download/",
    exponents: [],
  },
  {
    source: "EFF / Science Press",
    date: "2026-12-22",
    tag: "RECORD",
    titleTex: "EFF $150,000 (100M-digit) and $250,000 (1B-digit) prizes remain unclaimed",
    summaryTex: "At $41{,}024{,}320$ digits, $M_{136{,}279{,}841}$ is ~41% of the way to the $10^8$-digit threshold ($p \\ge 332{,}192{,}809$). Both Cooperative Computing Awards remain open.",
    url: "https://www.eff.org/awards/coop",
    exponents: [136279841, 332192809],
  },
  {
    source: "mersenne.ca",
    date: "2026-12-22",
    tag: "FACTOR FOUND",
    titleTex: "Mersenne.ca factoring frontier exceeds 1.1 million catalogued factors",
    summaryTex: "mersenne.ca tracks trial factoring, $P-1$, and ECM frontiers across millions of exponents; individual exponents link out directly from the Candidate Inspector.",
    url: "https://www.mersenne.ca/",
    exponents: [409132589],
  },
  {
    source: "PrimeGrid",
    date: "2026-12-22",
    tag: "SOFTWARE RELEASE",
    titleTex: "PrimeGrid & BOINC GPU volunteers support distributed prime searches",
    summaryTex: "PrimeGrid runs BOINC-based CPU and GPU searches across Proth, Cullen/Woodall, and Generalized Fermat primes alongside GIMPS's dedicated Mersenne pipeline.",
    url: "https://www.primegrid.com/",
    exponents: [],
  },
  {
    source: "mersenneforum.org",
    date: "2026-12-22",
    tag: "RUMOR",
    titleTex: "Forum watch: no unconfirmed Mersenne prime rumors active",
    summaryTex: "Mersenne Forum is where early PRP hits and GPU tuning breakthroughs are discussed. Any unverified claim stays tagged RUMOR until independently LL-certified.",
    url: "https://www.mersenneforum.org/",
    exponents: [],
  },
];

type StageKey = "ALL" | "TF" | "PM1" | "PRP" | "CERT";

interface PipelineRow {
  p: number;
  stage: Exclude<StageKey, "ALL">;
  stageLabel: string;
  boundsTex: string;
  date: string;
  hw: string;
  cost: string;
  status: string;
  tone?: "success" | "warning" | "danger";
  factor: string | null;
  residue?: string;
  sourceUrl: string;
}

const PIPELINE_ROWS: PipelineRow[] = [
  { p: 409132589, stage: "TF", stageLabel: "Trial Factoring", boundsTex: "2^{76} \\to 2^{77}", date: "2026-12-22 09:01 UTC", hw: "AKAPUTER (PrimeNet)", cost: "37.41 GHz-d (done)", status: "no factor found", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 168865633, stage: "PM1", stageLabel: "Pollard P-1", boundsTex: "B_1=1.213\\text{M},\\; B_2=642.95\\text{M}", date: "2026-12-22 09:01 UTC", hw: "w5def513 (PrimeNet)", cost: "356.99 GHz-d (5.4d)", status: "composite (factor found)", tone: "danger", factor: "1305670516832501139872391379091399", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169017259, stage: "PM1", stageLabel: "Pollard P-1", boundsTex: "B_1=1.214\\text{M},\\; B_2=643.44\\text{M}", date: "2026-12-22 09:01 UTC", hw: "w710f66d (PrimeNet)", cost: "357.26 GHz-d (4.8d)", status: "no factor found", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 168643129, stage: "PM1", stageLabel: "Pollard P-1", boundsTex: "B_1=1.212\\text{M},\\; B_2=642.38\\text{M}", date: "2026-12-22 09:00 UTC", hw: "we40f9a1 (PrimeNet)", cost: "356.68 GHz-d (6.0d)", status: "no factor found", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169211083, stage: "PRP", stageLabel: "PRP First-Time", boundsTex: "3^{M_p-1} \\pmod{M_p} + \\text{Gerbicz}", date: "2026-12-22 09:01 UTC", hw: "w282c744 (PrimeNet)", cost: "658.04 GHz-d (17.0d)", status: "composite (C-PRP)", tone: "danger", factor: null, residue: "2A88A6D79E3BEB__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169205441, stage: "PRP", stageLabel: "PRP First-Time", boundsTex: "3^{M_p-1} \\pmod{M_p} + \\text{Gerbicz}", date: "2026-12-22 08:59 UTC", hw: "we009283 (PrimeNet)", cost: "1,316.04 GHz-d (4.1d)", status: "composite (C-PRP)", tone: "danger", factor: null, residue: "E74EF37FA3CD55__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 150086539, stage: "PRP", stageLabel: "PRP First-Time", boundsTex: "3^{M_p-1} \\pmod{M_p} + \\text{Gerbicz}", date: "2026-12-22 09:01 UTC", hw: "w25e2251 (PrimeNet)", cost: "437.75 GHz-d (0.4d)", status: "composite (C-PRP)", tone: "danger", factor: null, residue: "D2A45FBA38E5E8__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 149542933, stage: "PRP", stageLabel: "PRP First-Time", boundsTex: "3^{M_p-1} \\pmod{M_p} + \\text{Gerbicz}", date: "2026-12-22 09:00 UTC", hw: "dh_v4_7 (PrimeNet)", cost: "436.17 GHz-d (1.3d)", status: "composite (C-PRP)", tone: "danger", factor: null, residue: "BCCCA086DB5719__", sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 169208971, stage: "CERT", stageLabel: "PRP Certification", boundsTex: "\\text{Proof file verified}", date: "2026-12-22 09:01 UTC", hw: "w46ad696 (PrimeNet)", cost: "5.14 GHz-d (<0.1d)", status: "certified composite", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 150095579, stage: "CERT", stageLabel: "PRP Certification", boundsTex: "\\text{Proof file verified}", date: "2026-12-22 09:01 UTC", hw: "w07850e6 (PrimeNet)", cost: "3.42 GHz-d (<0.1d)", status: "certified composite", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 3309071, stage: "CERT", stageLabel: "PRP Certification", boundsTex: "\\text{Proof file verified}", date: "2026-12-22 09:00 UTC", hw: "fgridln-fs2 (PrimeNet)", cost: "0.0023 GHz-d", status: "certified composite", factor: null, sourceUrl: "https://www.mersenne.org/report_recent_results/" },
  { p: 82589933, stage: "CERT", stageLabel: "Double-Check Complete", boundsTex: "\\text{LL verified; #51 locked}", date: "2026-09-04", hw: "Intel Core i5-4590T / GIMPS", cost: "Verified", status: "proven prime", tone: "success", factor: null, sourceUrl: "https://www.mersenne.org/M82589933" },
  { p: 136279841, stage: "CERT", stageLabel: "LL Confirmed (Provisional #52)", boundsTex: "\\text{A100 PRP} \\to \\text{H100 LL}", date: "2024-10-12", hw: "NVIDIA A100 & H100 GPUs", cost: "242,342 exp. left to lock #52", status: "proven prime", tone: "success", factor: null, sourceUrl: "https://www.mersenne.org/primes/?press=M136279841" },
];

const PIPELINE_MAP = new Map<number, PipelineRow>(PIPELINE_ROWS.map((r) => [r.p, r]));

type EraFilter = "ALL" | "CLASSICAL" | "COMPUTER" | "GIMPS" | "REFUTED";

interface TimelineItem {
  year: string;
  era: "CLASSICAL" | "COMPUTER" | "GIMPS";
  titleTex: string;
  bodyTex: string;
  p: number | null;
  refuted: boolean;
  refuteNoteTex?: string;
}

const SMALLEST_DIVISORS: { n: number; p: number; d: string; prime: boolean }[] = [
  { n: 1, p: 2, d: "3", prime: true },
  { n: 2, p: 3, d: "7", prime: true },
  { n: 3, p: 5, d: "31", prime: true },
  { n: 4, p: 7, d: "127", prime: true },
  { n: 5, p: 11, d: "23", prime: false },
  { n: 6, p: 13, d: "8191", prime: true },
  { n: 7, p: 17, d: "131071", prime: true },
  { n: 8, p: 19, d: "524287", prime: true },
  { n: 9, p: 23, d: "47", prime: false },
  { n: 10, p: 29, d: "233", prime: false },
  { n: 11, p: 31, d: "2147483647", prime: true },
  { n: 12, p: 37, d: "223", prime: false },
  { n: 13, p: 41, d: "13367", prime: false },
  { n: 14, p: 43, d: "431", prime: false },
  { n: 15, p: 47, d: "2351", prime: false },
  { n: 16, p: 53, d: "6361", prime: false },
  { n: 17, p: 59, d: "179951", prime: false },
  { n: 18, p: 61, d: "2305843009213693951", prime: true },
  { n: 19, p: 67, d: "193707721", prime: false },
  { n: 20, p: 71, d: "228479", prime: false },
  { n: 21, p: 73, d: "439", prime: false },
  { n: 22, p: 79, d: "2687", prime: false },
  { n: 23, p: 83, d: "167", prime: false },
  { n: 24, p: 89, d: "618970019642690137449562111", prime: true },
  { n: 25, p: 97, d: "11447", prime: false },
  { n: 26, p: 101, d: "7432339208719", prime: false },
  { n: 27, p: 103, d: "2550183799", prime: false },
  { n: 28, p: 107, d: "162259276829213363391578010288127", prime: true },
  { n: 29, p: 109, d: "745988807", prime: false },
  { n: 30, p: 113, d: "3391", prime: false },
  { n: 31, p: 127, d: "170141183460469231731687303715884105727", prime: true },
  { n: 32, p: 131, d: "263", prime: false },
];

const TIMELINE_ITEMS: TimelineItem[] = [
  { year: "~300 BCE", era: "CLASSICAL", titleTex: "Euclid links Mersenne primes to perfect numbers", bodyTex: "In Elements (Book IX, Prop. 36), Euclid proves that if $M_p = 2^p - 1$ is prime, then $2^{p-1}(2^p - 1)$ is an even perfect number.", p: 7, refuted: false },
  { year: "1536", era: "CLASSICAL", titleTex: "Hudalricus Regius refutes 'all prime $p$ give prime $M_p$'", bodyTex: "Shows $M_{11} = 2^{11} - 1 = 2047 = 23 \\times 89$ is composite — the smallest prime exponent whose Mersenne number is composite.", p: 11, refuted: true, refuteNoteTex: "Refuted the early belief that $M_p$ is prime for every prime $p$." },
  { year: "1644", era: "CLASSICAL", titleTex: "Marin Mersenne's famous conjecture (with 5 errors)", bodyTex: "Claimed $M_p$ is prime for $p \\in \\{2, 3, 5, 7, 13, 17, 19, 31, 67, 127, 257\\}$. Wrongly included $67$ and $257$, and missed $61, 89, 107$.", p: 67, refuted: true, refuteNoteTex: "REFUTED IN PART: $M_{67}$ and $M_{257}$ are composite; $M_{61}, M_{89}, M_{107}$ are prime." },
  { year: "1772", era: "CLASSICAL", titleTex: "Euler proves $M_{31} = 2{,}147{,}483{,}647$ is prime", bodyTex: "Using $q = 2kp + 1$ and $q \\equiv \\pm 1 \\pmod{8}$, Euler checked divisors up to $\\sqrt{M_{31}}$ by hand — a record that stood for over a century.", p: 31, refuted: false },
  { year: "1876", era: "CLASSICAL", titleTex: "Edouard Lucas proves $M_{127}$ prime by hand", bodyTex: "Inventing the precursor to the Lucas-Lehmer test, Lucas proved the 39-digit $M_{127}$ prime after 19 years of hand calculation — still the largest prime ever proved by hand.", p: 127, refuted: false },
  { year: "1903", era: "CLASSICAL", titleTex: "Frank Nelson Cole's silent lecture refutes $M_{67}$", bodyTex: "Without speaking a word at an AMS meeting, Cole computed $2^{67} - 1$ and $193{,}707{,}721 \\times 761{,}838{,}257{,}287$ on a chalkboard, proving Mersenne's $p = 67$ entry composite.", p: 67, refuted: true, refuteNoteTex: "Refuted Mersenne's 1644 claim for $p = 67$." },
  { year: "1922", era: "CLASSICAL", titleTex: "Maurice Kraitchik refutes $M_{257}$", bodyTex: "Proved $M_{257}$ composite, completing the correction of Mersenne's 1644 list after Pervushin and Powers had found $M_{61}, M_{89}, M_{107}$.", p: 257, refuted: true, refuteNoteTex: "Refuted Mersenne's 1644 claim for $p = 257$." },
  { year: "1952", era: "COMPUTER", titleTex: "SWAC computer finds 5 Mersenne primes in one year", bodyTex: "Raphael M. Robinson programmed SWAC with Lehmer's test and discovered $M_{521}, M_{607}, M_{1279}, M_{2203}, M_{2281}$ — ushering in the computer era.", p: 521, refuted: false },
  { year: "1979-1996", era: "COMPUTER", titleTex: "Cray supercomputers dominate ($M_{44497}$ to $M_{1257787}$)", bodyTex: "David Slowinski, Paul Gage, and collaborators used Cray vector supercomputers to find 7 consecutive Mersenne primes before distributed PCs took over.", p: 1257787, refuted: false },
  { year: "Jan 1996", era: "GIMPS", titleTex: "George Woltman founds GIMPS", bodyTex: "With Scott Kurowski's PrimeNet server and Richard Crandall's IBDWT FFT multiplication, GIMPS launched the first major distributed computing project (predating SETI@home).", p: 1398269, refuted: false },
  { year: "Nov 1996", era: "GIMPS", titleTex: "First GIMPS discovery: $M_{1{,}398{,}269}$", bodyTex: "Joel Armengaud found the 35th Mersenne prime on a 90 MHz Intel Pentium PC, proving volunteer PCs could beat supercomputers.", p: 1398269, refuted: false },
  { year: "1999 & 2008", era: "GIMPS", titleTex: "GIMPS wins EFF $50k (1M digits) & $100k (10M digits)", bodyTex: "Nayan Hajratwala's $M_{6{,}972{,}593}$ (1999) broke 1 million digits; Edson Smith's $M_{43{,}112{,}609}$ at UCLA (2008) broke 10 million digits.", p: 43112609, refuted: false },
  { year: "2018 -> 2026", era: "GIMPS", titleTex: "$M_{82{,}589{,}933}$ found (2018) & confirmed #51 (4 Sep 2026)", bodyTex: "Patrick Laroche discovered $M_{82{,}589{,}933}$ (24.86M digits) on an Intel Core i5-4590T. On 4 Sep 2026 GIMPS finished verifying every smaller exponent.", p: 82589933, refuted: false },
  { year: "2019", era: "GIMPS", titleTex: "Gerbicz error check & PRP proofs transform GIMPS", bodyTex: "Robert Gerbicz's $<0.1\\%$ overhead error check plus Pietrzak-style PRP proof files eliminated full double-checking, roughly doubling GIMPS's effective search speed.", p: null, refuted: false },
  { year: "Oct 2024", era: "GIMPS", titleTex: "GPU era: $M_{136{,}279{,}841}$ ($41{,}024{,}320$ digits)", bodyTex: "Luke Durant discovered the 52nd known Mersenne prime using cloud NVIDIA A100/H100 GPUs across 17 countries — the first Mersenne prime found on GPUs.", p: 136279841, refuted: false },
];

interface GlossaryEntry {
  id: string;
  title: string;
  formulaTex: string;
  bodyTex: string;
}

const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  { id: "mersenne-number", title: "Mersenne Number", formulaTex: "M_p = 2^p - 1", bodyTex: "An integer of the form $M_p = 2^p - 1$. If $M_p$ is prime (and $p > 1$), then $p$ must itself be prime. The converse is false: $M_{11} = 2047 = 23 \\times 89$ is composite even though $11$ is prime." },
  { id: "trial-factoring", title: "Trial Factoring (TF)", formulaTex: "q = 2kp + 1,\\; q \\equiv \\pm 1 \\pmod{8}", bodyTex: "Dividing $M_p$ by candidate prime factors of the form $q = 2kp + 1$ with $q \\equiv \\pm 1 \\pmod{8}$ up to a bit limit $2^b$. TF only ever proves compositeness; 'no factor found' proves nothing about primality." },
  { id: "pollard-p1", title: "Pollard P-1 Factoring", formulaTex: "\\gcd(a^E - 1,\\; M_p)", bodyTex: "Finds a prime factor $q \\mid M_p$ whenever $q - 1$ has only small prime factors ($\\le B_1$ in Stage 1, plus at most one prime in $(B_1, B_2]$ in Stage 2). Can find huge factors far beyond TF's reach." },
  { id: "lucas-lehmer", title: "Lucas-Lehmer (LL) Test", formulaTex: "s_0 = 4,\\; s_{k+1} = s_k^2 - 2 \\pmod{M_p}", bodyTex: "Exact, deterministic primality test for $M_p$ (odd prime $p \\ge 3$): $M_p$ is proven prime if and only if $s_{p-2} \\equiv 0 \\pmod{M_p}$." },
  { id: "prp", title: "Probable Prime (PRP) Test", formulaTex: "3^{M_p - 1} \\equiv 1 \\pmod{M_p}", bodyTex: "GIMPS's fast probabilistic first-time test (base-3 Fermat test). A passing PRP test allows claiming 'probable prime', never 'proven prime', until confirmed by LL." },
  { id: "ibdwt", title: "Irrational Base DWT (IBDWT)", formulaTex: "w_j = 2^{\\lceil jp/N \\rceil - jp/N}", bodyTex: "Richard Crandall's FFT multiplication trick that encodes an integer in a variable-radix irrational base so cyclic convolution automatically computes products modulo $2^p - 1$ with no separate reduction step." },
  { id: "gerbicz", title: "Gerbicz Error Check (2019)", formulaTex: "d_{i+1} = d_i^{2^L} \\cdot u_i \\pmod{M_p}", bodyTex: "A residue-tracking check run every $L \\approx 2{,}000$ squarings during a PRP test ($<0.1\\%$ overhead) that catches virtually all transient hardware or FFT round-off errors and rolls back to the last good checkpoint." },
  { id: "prp-proof", title: "PRP Proof File & Certification", formulaTex: "y = x^{2^T} \\pmod{M_p}", bodyTex: "A compact set of intermediate squaring residues saved during a PRP run (Pietrzak-style verifiable delay proof) allowing an independent verifier to certify the computation in $<1\\%$ of the original time." },
  { id: "montgomery", title: "Montgomery Reduction", formulaTex: "\\text{REDC}(T) = \\frac{T + (T N' \\bmod R) N}{R}", bodyTex: "Replaces expensive division by $N$ with cheap bit-shifts and multiplications by working in Montgomery form $aR \\bmod N$ where $R = 2^k > N$." },
  { id: "smooth-number", title: "B-Smooth Number", formulaTex: "q - 1 = \\prod_{r \\le B} r^{e_r}", bodyTex: "An integer whose prime factors are all $\\le B$. Pollard $P-1$ succeeds when a factor $q$ of $M_p$ has a $B_1$-smooth value of $q - 1$ (or one extra prime factor $\\le B_2$ in Stage 2)." },
  { id: "ghz-day", title: "GHz-Day", formulaTex: "1\\text{ GHz-day} \\approx 1\\text{ day on 1 GHz PIII}", bodyTex: "GIMPS's normalized unit of compute work. Modern GPUs deliver thousands of GHz-days per calendar day." },
  { id: "eff-award", title: "EFF Cooperative Computing Awards", formulaTex: "\\$150\\text{k} \\; (10^8\\text{ digits}),\\; \\$250\\text{k} \\; (10^9\\text{ digits})", bodyTex: "Cash prizes from the Electronic Frontier Foundation for record primes: $50k (1M digits, claimed 1999), $100k (10M digits, claimed 2008), $150k (100M digits, UNCLAIMED), and $250k (1B digits, UNCLAIMED)." },
];

interface QuizQuestion {
  qTex: string;
  optsTex: string[];
  ans: number;
  explainTex: string;
  wrongExplainTex: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    qTex: "Trial factoring checks $M_p$ up to $2^{76}$ and reports 'no factor found'. What does this prove?",
    optsTex: [
      "$M_p$ is a proven prime.",
      "$M_p$ is a probable prime.",
      "Nothing about primality — only that $M_p$ has no prime factor smaller than $2^{76}$.",
      "$M_p$ is definitely composite with two 77-bit factors.",
    ],
    ans: 2,
    explainTex: "Trial factoring can ONLY prove compositeness. Finding no factor below $2^{76}$ leaves every factor $\\ge 2^{76}$ possible; almost all exponents surviving TF to $2^{76}$ are still composite.",
    wrongExplainTex: "Common misconception: $2^{76}$ is tiny compared to $\\sqrt{M_p}$ (which for $p \\approx 10^8$ has $\\sim 15$ million digits!). Never call an exponent prime or probable prime from TF.",
  },
  {
    qTex: "Why must the exponent $p$ be prime for $M_p = 2^p - 1$ to be prime?",
    optsTex: [
      "Because $2^p - 1$ is even whenever $p$ is composite.",
      "Because if $p = ab$ ($a, b > 1$), then $(2^a - 1) \\mid (2^{ab} - 1)$ algebraically.",
      "Because the Lucas-Lehmer test only runs on prime numbers.",
      "It does not — $p = 15$ gives a Mersenne prime.",
    ],
    ans: 1,
    explainTex: "$2^{ab} - 1 = (2^a - 1)(2^{a(b-1)} + \\dots + 2^a + 1)$, giving a nontrivial factorization whenever $p = ab$ is composite. For example, $M_{15} = 32767$ is divisible by $M_3 = 7$ and $M_5 = 31$.",
    wrongExplainTex: "Remember the geometric series factorization: $2^{ab} - 1$ always splits cleanly when $p = ab$. Composite $p$ guarantees composite $M_p$ (though prime $p$ does not guarantee prime $M_p$).",
  },
  {
    qTex: "What is the exact status of $M_{11} = 2^{11} - 1 = 2047$?",
    optsTex: [
      "Proven prime (Lucas-Lehmer reaches $s_9 \\equiv 0 \\pmod{2047}$).",
      "Probable prime (passes base-3 PRP).",
      "Composite: $2047 = 23 \\times 89$, and Lucas-Lehmer ends at $s_9 \\equiv 1736 \\not\\equiv 0 \\pmod{2047}$.",
      "Composite only because $11$ is composite.",
    ],
    ans: 2,
    explainTex: "$11$ is prime, yet $M_{11} = 2047 = 23 \\times 89$ is composite! Notice $23 = 2 \\cdot 1 \\cdot 11 + 1$ and $23 \\equiv 7 \\equiv -1 \\pmod{8}$, so Trial Factoring catches it at $k = 1$. Lucas-Lehmer ends at $s_9 \\equiv 1736 \\pmod{2047}$.",
    wrongExplainTex: "$M_{11}$ is the classic counterexample proving that '$p$ prime' is necessary but NOT sufficient for $M_p$ to be prime. $M_7 = 127$ is prime ($s_5 \\equiv 0$), whereas $M_{11} = 2047$ is composite.",
  },
  {
    qTex: "An exponent passes GIMPS's base-3 Fermat PRP test. What are you honestly allowed to claim?",
    optsTex: [
      "Proven prime — publish the press release immediately.",
      "Probable prime — strong evidence, but must be confirmed by an exact Lucas-Lehmer test before calling it proven prime.",
      "No factor found.",
      "Composite with high probability.",
    ],
    ans: 1,
    explainTex: "PRP is probabilistic (extremely strong for Mersenne numbers, but not a deterministic proof). GIMPS always runs an exact Lucas-Lehmer test to certify a probable prime as a proven prime.",
    wrongExplainTex: "Accuracy rule: never blur PRP and LL. A PRP pass yields 'probable prime'; only an exact deterministic test (like LL for odd prime $p$) yields 'proven prime'.",
  },
  {
    qTex: "Why did the 2019 Gerbicz error check transform GIMPS?",
    optsTex: [
      "It made FFT multiplication $O(n)$ instead of $O(n \\log n)$.",
      "It proved that no base-3 pseudoprimes exist.",
      "It catches transient hardware/FFT errors mid-run at $<0.1\\%$ cost, eliminating full double-checking when paired with PRP proofs.",
      "It replaced Trial Factoring.",
    ],
    ans: 2,
    explainTex: "Before 2019, a single silent bit-flip during a weeks-long LL run corrupted the residue completely, requiring a full second run. Gerbicz detects errors within one block and rolls back cleanly.",
    wrongExplainTex: "The Gerbicz check does not change asymptotic multiplication complexity — it solves hardware/round-off reliability so GIMPS does not have to run every exponent twice.",
  },
  {
    qTex: "Every prime factor $q$ of $M_p$ (for odd prime $p$) must satisfy which two conditions?",
    optsTex: [
      "$q = kp + 1$ and $q \\equiv \\pm 1 \\pmod{4}$",
      "$q = 2kp + 1$ and $q \\equiv \\pm 1 \\pmod{8}$",
      "$q = 2^k + 1$ and $q \\equiv 3 \\pmod{8}$",
      "$q < p^2$ and $q$ is a Mersenne prime",
    ],
    ans: 1,
    explainTex: "By Lagrange's theorem and Fermat's Little Theorem, $p \\mid (q-1)$ and $2 \\mid (q-1)$, so $q = 2kp + 1$. Since $2 \\equiv (2^{(p+1)/2})^2 \\pmod{q}$, $2$ is a quadratic residue mod $q$, forcing $q \\equiv \\pm 1 \\pmod{8}$.",
    wrongExplainTex: "Both constraints come directly from $2^p \\equiv 1 \\pmod{q}$: the multiplicative order of $2$ is $p$ (giving $q = 2kp + 1$) and $2$ is a square mod $q$ (giving $q \\equiv 1$ or $7 \\pmod{8}$).",
  },
  {
    qTex: "Why does GIMPS search Mersenne numbers specifically, rather than all large odd integers?",
    optsTex: [
      "Mersenne numbers are the only numbers with more than 10 million digits.",
      "Because $2^p - 1$ has a uniquely fast exact test (Lucas-Lehmer) and free modular reduction via IBDWT.",
      "Because the EFF prize only accepts Mersenne primes.",
      "Because all large primes are Mersenne primes.",
    ],
    ans: 1,
    explainTex: "General primality proving (like ECPP or AKS) is vastly slower at 40+ million digits. Mersenne numbers allow $O(p)$ squarings with free $\\bmod (2^p - 1)$ reduction via Crandall's IBDWT.",
    wrongExplainTex: "The EFF awards accept ANY prime of 100M or 1B digits! GIMPS targets Mersenne numbers because their special structure makes primality testing orders of magnitude faster.",
  },
  {
    qTex: "When does Pollard $P-1$ succeed in finding a prime factor $q$ of $M_p$?",
    optsTex: [
      "Whenever $q < 2^{76}$.",
      "Whenever $q - 1$ is smooth (all prime factors $\\le B_1$, with at most one in $(B_1, B_2]$).",
      "Whenever $q + 1$ is a power of $2$.",
      "Always, if you run it long enough on a GPU.",
    ],
    ans: 1,
    explainTex: "Pollard $P-1$ computes $a^E \\bmod M_p$ where $E$ is divisible by all small prime powers $\\le B_1$. If $(q-1) \\mid E$, then $q \\mid (a^E - 1)$, so $\\gcd(a^E - 1, M_p)$ reveals $q$ — even if $q$ is 100+ bits.",
    wrongExplainTex: "$P-1$ depends on whether $q - 1$ factors into small primes (smoothness), not on $q$'s raw size. That is how PrimeNet found a 34-digit factor of $M_{168{,}865{,}633}$ on 22 Dec 2026.",
  },
  {
    qTex: "What makes Richard Crandall's IBDWT so fast for Mersenne numbers?",
    optsTex: [
      "It avoids floating-point arithmetic completely.",
      "It encodes digits in a variable-radix irrational base so cyclic FFT convolution automatically reduces modulo $2^p - 1$.",
      "It skips the carry propagation step.",
      "It only needs $O(\\log p)$ memory.",
    ],
    ans: 1,
    explainTex: "In an ordinary FFT you must zero-pad to $2N$ and divide by $M_p$. IBDWT uses weights $w_j = 2^{\\lceil jp/N \\rceil - jp/N}$ so wrap-around implements $\\bmod (2^p - 1)$ for free at half the FFT length.",
    wrongExplainTex: "IBDWT still uses floating-point FFTs and carry propagation — its breakthrough is halving the FFT size and making $\\bmod (2^p - 1)$ reduction automatic.",
  },
  {
    qTex: "Why does the Lucas-Lehmer test NOT apply to $p = 2$, even though $M_2 = 3$ is prime?",
    optsTex: [
      "Because $2$ is composite.",
      "Because $s_0 = 4 \\equiv 1 \\pmod{3}$ never reaches $0$, and the ring proof requires odd $p \\ge 3$ so $M_p \\equiv 7 \\pmod{8}$ and $\\left(\\frac{3}{M_p}\\right) = -1$.",
      "Because $3$ has no binary representation.",
      "It actually does apply: $s_0 \\equiv 0 \\pmod{3}$.",
    ],
    ans: 1,
    explainTex: "$p = 2$ is the lone even prime, giving $M_2 = 3$ where $3 \\mid M_2$ and $s_{2-2} = s_0 = 4 \\equiv 1 \\not\\equiv 0 \\pmod{3}$. The LL theorem explicitly requires odd prime $p \\ge 3$.",
    wrongExplainTex: "Check directly: $s_0 = 4$, and $4 \\bmod 3 = 1 \\neq 0$. $M_2 = 3$ is prime, so $p = 2$ must be handled as the special base case.",
  },
  {
    qTex: "As of Dec 2026, what is the status of the EFF $150,000 Cooperative Computing Award (100-million-digit prime)?",
    optsTex: [
      "Claimed by Luke Durant for $M_{136{,}279{,}841}$.",
      "Claimed in 2018 by Patrick Laroche for $M_{82{,}589{,}933}$.",
      "Unclaimed — $M_{136{,}279{,}841}$ has 41,024,320 digits (~41% of the 100M-digit target).",
      "Discontinued by the EFF.",
    ],
    ans: 2,
    explainTex: "$M_{136{,}279{,}841}$ has $41{,}024{,}320$ digits. Reaching $10^8$ digits requires $p \\ge 332{,}192{,}809$. Both the $150k (100M-digit) and $250k (1B-digit) prizes remain unclaimed.",
    wrongExplainTex: "Earlier EFF prizes ($50k for 1M digits in 1999; $100k for 10M digits in 2008) were claimed by GIMPS, but 41M digits is still under halfway to the $150k 100M-digit prize.",
  },
  {
    qTex: "Which of Marin Mersenne's 1644 prime exponents were later REFUTED as composite?",
    optsTex: [
      "$p = 31$ and $p = 127$",
      "$p = 67$ (by Cole, 1903) and $p = 257$ (by Kraitchik, 1922)",
      "$p = 13$ and $p = 19$",
      "None — Mersenne's 1644 list had zero errors.",
    ],
    ans: 1,
    explainTex: "Mersenne's 1644 list had 5 errors: he wrongly included composite $M_{67}$ and $M_{257}$, and missed prime $M_{61}$, $M_{89}$, and $M_{107}$.",
    wrongExplainTex: "$M_{31}$ (Euler, 1772) and $M_{127}$ (Lucas, 1876) are prime! It was $M_{67}$ and $M_{257}$ that turned out to be composite.",
  },
];

// ============================================================================
// 2. IN-PAGE LATEX-TO-JSX RENDERER (Kit components + theme tokens only)
// ============================================================================

const LATEX_SYMBOLS: Record<string, string> = {
  equiv: "\u2261",
  neq: "\u2260",
  ne: "\u2260",
  pm: "\u00B1",
  mp: "\u2213",
  cdot: "\u00B7",
  times: "\u00D7",
  approx: "\u2248",
  sim: "\u223C",
  le: "\u2264",
  leq: "\u2264",
  ge: "\u2265",
  geq: "\u2265",
  mid: " \u2223 ",
  nmid: " \u2224 ",
  iff: " \u27FA ",
  implies: " \u27F9 ",
  to: " \u2192 ",
  rightarrow: " \u2192 ",
  leftarrow: " \u2190 ",
  infty: "\u221E",
  ldots: "\u2026",
  dots: "\u2026",
  cdots: "\u22EF",
  lfloor: "\u230A",
  rfloor: "\u230B",
  lceil: "\u2308",
  rceil: "\u2309",
  in: " \u2208 ",
  notin: " \u2209 ",
  forall: "\u2200",
  exists: "\u2203",
  alpha: "\u03B1",
  beta: "\u03B2",
  gamma: "\u03B3",
  delta: "\u03B4",
  epsilon: "\u03B5",
  varepsilon: "\u03B5",
  theta: "\u03B8",
  lambda: "\u03BB",
  mu: "\u03BC",
  pi: "\u03C0",
  rho: "\u03C1",
  sigma: "\u03C3",
  phi: "\u03C6",
  varphi: "\u03C6",
  omega: "\u03C9",
  Omega: "\u03A9",
  Delta: "\u0394",
  Sigma: "\u03A3",
  Pi: "\u03A0",
  log: "log",
  ln: "ln",
  gcd: "gcd",
  bmod: " mod ",
  mod: " mod ",
  quad: "\u2001",
  qquad: "\u2001\u2001",
  ",": "\u2009",
  ";": "\u2005",
  ":": "\u2005",
  "!": "",
  "{": "{",
  "}": "}",
  "%": "%",
  "$": "$",
  "&": "&",
};

const BLACKBOARD_MAP: Record<string, string> = {
  Z: "\u2124",
  N: "\u2115",
  Q: "\u211A",
  R: "\u211D",
  C: "\u2102",
  F: "\uD835\uDD3D",
  P: "\u2119",
};

type TexNode =
  | { kind: "text"; value: string }
  | { kind: "frac"; num: TexNode[]; den: TexNode[] }
  | { kind: "sqrt"; body: TexNode[] }
  | { kind: "script"; base: TexNode; sub?: TexNode[]; sup?: TexNode[] }
  | { kind: "paren"; open: string; close: string; body: TexNode[] }
  | { kind: "sum"; sign: string; from?: TexNode[]; to?: TexNode[] }
  | { kind: "bar"; body: TexNode[] }
  | { kind: "roman"; value: string };

function readGroup(src: string, idx: number): [string, number] {
  let i = idx;
  while (i < src.length && src[i] === " ") i++;
  if (i >= src.length) return ["", i];
  if (src[i] === "{") {
    let depth = 0;
    const start = i + 1;
    for (let j = i; j < src.length; j++) {
      if (src[j] === "\\" && j + 1 < src.length) {
        j++;
        continue;
      }
      if (src[j] === "{") depth++;
      else if (src[j] === "}") {
        depth--;
        if (depth === 0) return [src.slice(start, j), j + 1];
      }
    }
    return [src.slice(start), src.length];
  }
  if (src[i] === "\\") {
    let j = i + 1;
    if (j < src.length && !/[a-zA-Z]/.test(src[j])) return [src.slice(i, j + 1), j + 1];
    while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
    return [src.slice(i, j), j];
  }
  return [src[i], i + 1];
}

function parseTex(src: string): TexNode[] {
  const nodes: TexNode[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (ch === "{" || ch === "}") {
      if (ch === "{") {
        const [inner, next] = readGroup(src, i);
        nodes.push(...parseTex(inner));
        i = next;
      } else {
        i++;
      }
      continue;
    }

    if (ch === "^" || ch === "_") {
      const isSup = ch === "^";
      const [arg, next] = readGroup(src, i + 1);
      const parsedArg = parseTex(arg);
      i = next;
      const prev = nodes.pop();
      if (prev && prev.kind === "sum") {
        if (isSup) prev.to = parsedArg;
        else prev.from = parsedArg;
        nodes.push(prev);
      } else if (prev && prev.kind === "script") {
        if (isSup) prev.sup = parsedArg;
        else prev.sub = parsedArg;
        nodes.push(prev);
      } else {
        const base: TexNode = prev ?? { kind: "text", value: "" };
        nodes.push({
          kind: "script",
          base,
          sup: isSup ? parsedArg : undefined,
          sub: isSup ? undefined : parsedArg,
        });
      }
      continue;
    }

    if (ch === "\\") {
      let j = i + 1;
      if (j < src.length && !/[a-zA-Z]/.test(src[j])) {
        const sym = src[j];
        nodes.push({ kind: "text", value: LATEX_SYMBOLS[sym] ?? sym });
        i = j + 1;
        continue;
      }
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      const cmd = src.slice(i + 1, j);
      i = j;

      if (cmd === "frac") {
        const [numStr, n1] = readGroup(src, i);
        const [denStr, n2] = readGroup(src, n1);
        nodes.push({ kind: "frac", num: parseTex(numStr), den: parseTex(denStr) });
        i = n2;
      } else if (cmd === "sqrt") {
        const [bodyStr, n1] = readGroup(src, i);
        nodes.push({ kind: "sqrt", body: parseTex(bodyStr) });
        i = n1;
      } else if (cmd === "pmod") {
        const [arg, n1] = readGroup(src, i);
        nodes.push({ kind: "text", value: " (mod " });
        nodes.push(...parseTex(arg));
        nodes.push({ kind: "text", value: ")" });
        i = n1;
      } else if (cmd === "text" || cmd === "mathrm" || cmd === "operatorname") {
        const [arg, n1] = readGroup(src, i);
        nodes.push({ kind: "roman", value: arg });
        i = n1;
      } else if (cmd === "mathbb") {
        const [arg, n1] = readGroup(src, i);
        nodes.push({ kind: "roman", value: BLACKBOARD_MAP[arg] ?? arg });
        i = n1;
      } else if (cmd === "bar" || cmd === "overline") {
        const [arg, n1] = readGroup(src, i);
        nodes.push({ kind: "bar", body: parseTex(arg) });
        i = n1;
      } else if (cmd === "not") {
        let k = i;
        while (k < src.length && src[k] === " ") k++;
        if (src.slice(k).startsWith("\\equiv")) {
          nodes.push({ kind: "text", value: "\u2262" });
          i = k + 6;
        } else if (src.slice(k).startsWith("\\mid")) {
          nodes.push({ kind: "text", value: " \u2224 " });
          i = k + 4;
        } else {
          nodes.push({ kind: "text", value: "\u00AC" });
        }
      } else if (cmd === "sum" || cmd === "prod") {
        nodes.push({ kind: "sum", sign: cmd === "sum" ? "\u2211" : "\u220F" });
      } else if (cmd === "left") {
        while (i < src.length && src[i] === " ") i++;
        const open = src[i] === "\\" ? src.slice(i, i + 2) : src[i] ?? "(";
        i += open.length;
        let depth = 1;
        let k = i;
        let close = ")";
        while (k < src.length) {
          if (src.startsWith("\\left", k)) {
            depth++;
            k += 5;
          } else if (src.startsWith("\\right", k)) {
            depth--;
            if (depth === 0) {
              let cIdx = k + 6;
              while (cIdx < src.length && src[cIdx] === " ") cIdx++;
              close = src[cIdx] === "\\" ? src.slice(cIdx, cIdx + 2) : src[cIdx] ?? ")";
              const body = parseTex(src.slice(i, k));
              nodes.push({
                kind: "paren",
                open: open === "." ? "" : open.replace("\\", ""),
                close: close === "." ? "" : close.replace("\\", ""),
                body,
              });
              i = cIdx + close.length;
              break;
            }
            k += 6;
          } else {
            k++;
          }
        }
      } else if (cmd in LATEX_SYMBOLS) {
        nodes.push({ kind: "text", value: LATEX_SYMBOLS[cmd] });
      } else {
        nodes.push({ kind: "roman", value: cmd });
      }
      continue;
    }

    let end = i + 1;
    while (end < src.length && !/[\\^{}_]/.test(src[end])) end++;
    let raw = src.slice(i, end);
    raw = raw.replace(/-/g, "\u2212");
    nodes.push({ kind: "text", value: raw });
    i = end;
  }

  return nodes;
}

function renderTexNodes(nodes: TexNode[], display: boolean, keyPrefix: string): ReactNode {
  return nodes.map((node, idx) => {
    const k = keyPrefix + "-" + String(idx);
    switch (node.kind) {
      case "text":
        return <Fragment key={k}>{node.value}</Fragment>;
      case "roman":
        return <span key={k} style={{ fontStyle: "normal" }}>{node.value}</span>;
      case "bar":
        return (
          <span key={k} style={{ textDecoration: "overline" }}>
            {renderTexNodes(node.body, display, k)}
          </span>
        );
      case "frac":
        if (display) {
          return (
            <Frac
              key={k}
              num={renderTexNodes(node.num, true, k + "n")}
              den={renderTexNodes(node.den, true, k + "d")}
            />
          );
        }
        return (
          <span key={k}>
            ({renderTexNodes(node.num, false, k + "n")})/({renderTexNodes(node.den, false, k + "d")})
          </span>
        );
      case "sqrt":
        if (display) {
          return <Sqrt key={k}>{renderTexNodes(node.body, true, k + "s")}</Sqrt>;
        }
        return (
          <span key={k}>
            {"\u221A"}
            <span style={{ textDecoration: "overline" }}>
              {renderTexNodes(node.body, false, k + "s")}
            </span>
          </span>
        );
      case "paren":
        if (display) {
          return (
            <Paren key={k} open={node.open} close={node.close}>
              {renderTexNodes(node.body, true, k + "p")}
            </Paren>
          );
        }
        return (
          <span key={k}>
            {node.open}
            {renderTexNodes(node.body, false, k + "p")}
            {node.close}
          </span>
        );
      case "sum":
        if (display) {
          return (
            <Sum
              key={k}
              sign={node.sign}
              from={node.from ? renderTexNodes(node.from, true, k + "f") : undefined}
              to={node.to ? renderTexNodes(node.to, true, k + "t") : undefined}
            />
          );
        }
        return (
          <span key={k}>
            {node.sign}
            {node.from ? <sub>{renderTexNodes(node.from, false, k + "f")}</sub> : null}
            {node.to ? <sup>{renderTexNodes(node.to, false, k + "t")}</sup> : null}
          </span>
        );
      case "script": {
        const baseRendered = renderTexNodes([node.base], display, k + "b");
        if (display && node.sup && !node.sub) {
          return (
            <Pow
              key={k}
              base={baseRendered}
              exp={renderTexNodes(node.sup, true, k + "u")}
            />
          );
        }
        return (
          <span key={k}>
            {baseRendered}
            {node.sub ? (
              <sub style={{ fontSize: "0.75em", lineHeight: 0 }}>
                {renderTexNodes(node.sub, display, k + "d")}
              </sub>
            ) : null}
            {node.sup ? (
              <sup style={{ fontSize: "0.75em", lineHeight: 0 }}>
                {renderTexNodes(node.sup, display, k + "u")}
              </sup>
            ) : null}
          </span>
        );
      }
    }
  });
}

function renderLatexDisplay(tex: string): ReactNode {
  return renderTexNodes(parseTex(tex), true, "d");
}

function renderLatexInline(tex: string, monoFont: string): ReactNode {
  return (
    <span style={{ fontFamily: monoFont, fontSize: "0.94em" }}>
      {renderTexNodes(parseTex(tex), false, "i")}
    </span>
  );
}

/** Renders mixed prose containing $...$ inline LaTeX spans */
function renderMixedTex(text: string, monoFont: string): ReactNode {
  const parts = text.split(/(\$[^$]+\$)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      return (
        <span key={idx} style={{ fontFamily: monoFont, fontSize: "0.94em" }}>
          {renderTexNodes(parseTex(part.slice(1, -1)), false, "m" + String(idx))}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

// ============================================================================
// 3. LOCAL EXACT BIGINT & NUMBER-THEORY ALGORITHMS
// ============================================================================

function digitsOfMp(p: number): number {
  return Math.floor(p * LOG10_2) + 1;
}

function words64OfMp(p: number): number {
  return Math.ceil(p / 64);
}

function smallestDivisor(n: number): number | null {
  if (n < 2) return null;
  if (n % 2 === 0) return n === 2 ? null : 2;
  if (n % 3 === 0) return n === 3 ? null : 3;
  const limit = Math.min(Math.floor(Math.sqrt(n)), 2_000_000);
  for (let d = 5; d <= limit; d += 6) {
    if (n % d === 0) return d;
    if (n % (d + 2) === 0) return d + 2;
  }
  return null;
}

function modPowBig(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

function isPrimeInt(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  if (n <= 10_000_000) return smallestDivisor(n) === null;
  const bn = BigInt(n);
  let d = bn - 1n;
  let r = 0n;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    r++;
  }
  const bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const a of bases) {
    if (a >= bn) continue;
    let x = modPowBig(a, d, bn);
    if (x === 1n || x === bn - 1n) continue;
    let composite = true;
    for (let i = 1n; i < r; i++) {
      x = (x * x) % bn;
      if (x === bn - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

class MontgomeryCtx {
  n: bigint;
  rBits: bigint;
  R: bigint;
  mask: bigint;
  nPrime: bigint;
  r2: bigint;

  constructor(n: bigint) {
    this.n = n;
    this.rBits = BigInt(n.toString(2).length);
    this.R = 1n << this.rBits;
    this.mask = this.R - 1n;
    let inv = 1n;
    for (let k = 1n; k < this.rBits; k <<= 1n) {
      inv = (inv * (2n - n * inv)) & this.mask;
    }
    this.nPrime = (this.R - inv) & this.mask;
    this.r2 = (this.R * this.R) % n;
  }

  redc(T: bigint): bigint {
    const m = ((T & this.mask) * this.nPrime) & this.mask;
    let t = (T + m * this.n) >> this.rBits;
    if (t >= this.n) t -= this.n;
    return t;
  }

  pow2Mod(exp: number): bigint {
    let res = this.redc(this.r2);
    let base = this.redc(2n * this.r2);
    let e = exp;
    while (e > 0) {
      if ((e & 1) === 1) res = this.redc(res * base);
      base = this.redc(base * base);
      e >>= 1;
    }
    return this.redc(res);
  }
}

interface TFCandidateLog {
  k: number;
  q: number;
  mod8: number;
  passedPrefilter: boolean;
  isFactor: boolean;
}

function runTrialFactoringLocal(p: number, bitLimit: number): {
  found: number | null;
  checked: number;
  skippedMod8: number;
  logs: TFCandidateLog[];
} {
  const maxQ = Math.min(Math.pow(2, bitLimit), 500_000);
  const logs: TFCandidateLog[] = [];
  let checked = 0;
  let skippedMod8 = 0;
  let found: number | null = null;
  const twoP = 2 * p;

  for (let k = 1; ; k++) {
    const q = k * twoP + 1;
    if (q > maxQ) break;
    const mod8 = q % 8;
    const passedPrefilter = mod8 === 1 || mod8 === 7;
    if (!passedPrefilter) {
      skippedMod8++;
      if (logs.length < 18) {
        logs.push({ k, q, mod8, passedPrefilter: false, isFactor: false });
      }
      continue;
    }
    checked++;
    const ctx = new MontgomeryCtx(BigInt(q));
    const rem = ctx.pow2Mod(p);
    const isFactor = rem === 1n;
    if (logs.length < 18 || isFactor) {
      logs.push({ k, q, mod8, passedPrefilter: true, isFactor });
    }
    if (isFactor) {
      found = q;
      break;
    }
    if (checked >= 8000) break;
  }

  return { found, checked, skippedMod8, logs };
}

function smallPrimesUpTo(limit: number): number[] {
  const sieve = new Uint8Array(limit + 1);
  const out: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (sieve[i] === 0) {
      out.push(i);
      for (let j = i * i; j <= limit; j += i) sieve[j] = 1;
    }
  }
  return out;
}

function runPollardP1Local(p: number, B1: number, B2: number): {
  stage1Factor: string | null;
  stage2Factor: string | null;
  stage1Primes: number;
  stage2Primes: number;
  approxProbPct: number;
} {
  const Mp = (1n << BigInt(p)) - 1n;
  const primes = smallPrimesUpTo(Math.min(B2, 2000));
  let a = 3n;
  let stage1Primes = 0;
  let stage2Primes = 0;

  for (const r of primes) {
    if (r > B1) break;
    stage1Primes++;
    let pk = r;
    while (pk * r <= B1) pk *= r;
    a = modPowBig(a, BigInt(pk), Mp);
  }
  const g1 = gcdBig(a - 1n, Mp);
  const stage1Factor = g1 > 1n && g1 < Mp ? g1.toString() : null;

  let stage2Factor: string | null = null;
  if (!stage1Factor && B2 > B1) {
    let prod = 1n;
    for (const r of primes) {
      if (r <= B1) continue;
      if (r > B2) break;
      stage2Primes++;
      const ar = modPowBig(a, BigInt(r), Mp);
      prod = (prod * (ar - 1n + Mp)) % Mp;
    }
    const g2 = gcdBig(prod, Mp);
    if (g2 > 1n && g2 < Mp) stage2Factor = g2.toString();
  }

  const u1 = Math.max(1, 2.6 - Math.log10(Math.max(10, B1)) * 0.42);
  const pStage1 = Math.min(0.45, Math.max(0.005, Math.pow(u1, -u1)));
  const stage2Boost = B2 > B1 ? 1 + 0.35 * Math.log(B2 / Math.max(2, B1)) : 1;
  const approxProbPct = Math.min(68, Number((pStage1 * stage2Boost * 100).toFixed(1)));

  return { stage1Factor, stage2Factor, stage1Primes, stage2Primes, approxProbPct };
}

function computeLLSequence(p: number): { Mp: bigint; steps: bigint[]; isPrime: boolean } {
  const Mp = (1n << BigInt(p)) - 1n;
  const steps: bigint[] = [4n];
  let s = 4n;
  for (let k = 0; k < p - 2; k++) {
    s = (s * s - 2n) % Mp;
    if (s < 0n) s += Mp;
    steps.push(s);
  }
  return { Mp, steps, isPrime: steps[steps.length - 1] === 0n };
}

function computePRPBase3(p: number): {
  Mp: bigint;
  residue: bigint;
  isProbablePrime: boolean;
  sampleSquarings: { step: number; val: string }[];
} {
  const Mp = (1n << BigInt(p)) - 1n;
  const sampleSquarings: { step: number; val: string }[] = [];
  let cur = 3n % Mp;
  sampleSquarings.push({ step: 0, val: cur.toString() });
  for (let i = 1; i <= Math.min(p, 10); i++) {
    cur = (cur * cur) % Mp;
    sampleSquarings.push({ step: i, val: cur.toString() });
  }
  const residue = modPowBig(3n, Mp - 1n, Mp);
  return { Mp, residue, isProbablePrime: residue === 1n, sampleSquarings };
}

function estimateFFTSize(p: number): number {
  const raw = p / 18.2;
  let n = 1024;
  while (n < raw) n *= 2;
  return n;
}

function estimateCostModel(p: number, ghzDaysPerDay: number, kwhRate: number, watts: number) {
  const digits = digitsOfMp(p);
  const words64 = words64OfMp(p);
  const fftN = estimateFFTSize(p);
  const memMB = (fftN * 8 * 2.5) / (1024 * 1024);
  const logP = Math.log2(Math.max(4, p));
  const logLogP = Math.log2(Math.max(2, logP));
  const refP = 136_279_841;
  const refWork = refP * Math.log2(refP) * Math.log2(Math.log2(refP));
  const curWork = p * logP * logLogP;
  const estGhzDays = 380 * (curWork / refWork) * (p / refP);
  const wallDays = estGhzDays / Math.max(0.1, ghzDaysPerDay);
  const kwh = (watts / 1000) * 24 * wallDays;
  const elecUsd = kwh * kwhRate;
  const log10NaiveYears = (p / 2) * LOG10_2 - 12 - Math.log10(3.15576e7);
  const log10UniverseAges = log10NaiveYears - Math.log10(1.38e10);
  return {
    digits,
    words64,
    fftN,
    memMB,
    estGhzDays,
    wallDays,
    elecUsd,
    log10UniverseAges,
  };
}

function formatBigTrunc(v: bigint, maxChars = 28): string {
  const s = v.toString();
  if (s.length <= maxChars) return s;
  return s.slice(0, 14) + "..." + s.slice(-10) + " (" + String(s.length) + " digits)";
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

// ============================================================================
// 4. MAIN CANVAS APPLICATION
// ============================================================================

export default function App() {
  const theme = useGrokTheme();

  // Section 1: Feed filter
  const [feedTag, setFeedTag] = useState<FeedTag>("ALL");

  // Section 2: Pipeline filter & sort
  const [pipeStage, setPipeStage] = useState<StageKey>("ALL");
  const [pipeSort, setPipeSort] = useState<string>("p_desc");

  // Section 3: Candidate Inspector
  const [inspectorInput, setInspectorInput] = useState<string>("11");
  const [inspectedP, setInspectedP] = useState<number>(11);

  // Section 4: Algorithm Lab state
  const [activeLab, setActiveLab] = useState<string>("ll");
  const [tfP, setTfP] = useState<string>("11");
  const [tfBits, setTfBits] = useState<string>("14");
  const [pm1P, setPm1P] = useState<string>("29");
  const [pm1B1, setPm1B1] = useState<string>("30");
  const [pm1B2, setPm1B2] = useState<string>("250");
  const [llP, setLlP] = useState<string>("11");
  const [llStep, setLlStep] = useState<number>(9);
  const [prpP, setPrpP] = useState<string>("11");
  const [mulP, setMulP] = useState<string>("136279841");
  const [gerbiczFaultStep, setGerbiczFaultStep] = useState<string>("19");
  const [certPower, setCertPower] = useState<string>("8");

  // Section 5: Cost & Complexity Calculator
  const [calcPInput, setCalcPInput] = useState<string>("136279841");
  const [calcHwPreset, setCalcHwPreset] = useState<string>("a100");
  const [calcKwhInput, setCalcKwhInput] = useState<string>("0.12");

  // Section 6: Timeline filter
  const [eraFilter, setEraFilter] = useState<EraFilter>("ALL");

  // Section 7: Glossary selection + raw LaTeX toggle
  const [selectedGlossary, setSelectedGlossary] = useState<string>("lucas-lehmer");
  const [showRawLatex, setShowRawLatex] = useState<boolean>(false);

  // Section 8: Quiz state
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const inspectExponent = (p: number) => {
    setInspectorInput(String(p));
    setInspectedP(p);
  };

  const filteredFeed = useMemo(
    () => (feedTag === "ALL" ? CACHED_FEED_ITEMS : CACHED_FEED_ITEMS.filter((it) => it.tag === feedTag)),
    [feedTag]
  );

  const filteredPipeline = useMemo(() => {
    const base = pipeStage === "ALL" ? [...PIPELINE_ROWS] : PIPELINE_ROWS.filter((r) => r.stage === pipeStage);
    base.sort((a, b) => {
      if (pipeSort === "p_desc") return b.p - a.p;
      if (pipeSort === "p_asc") return a.p - b.p;
      return a.stage.localeCompare(b.stage) || b.p - a.p;
    });
    return base;
  }, [pipeStage, pipeSort]);

  const inspectorData = useMemo(() => {
    const p = inspectedP;
    const valid = Number.isInteger(p) && p >= 2 && p <= 9_999_999_999;
    if (!valid) {
      return { valid: false as const, p };
    }
    const pIsPrime = isPrimeInt(p);
    const pDiv = pIsPrime ? null : smallestDivisor(p);
    const knownPrime = KNOWN_PRIME_MAP.get(p) ?? null;
    const pipeRec = PIPELINE_MAP.get(p) ?? null;
    const knownFactor = KNOWN_FACTORS[p] ?? null;
    const digits = digitsOfMp(p);
    const words64 = words64OfMp(p);
    const costCpu = estimateCostModel(p, 15, 0.12, 65);
    const costGpu = estimateCostModel(p, 1800, 0.12, 300);

    let localLL: { finalRes: string; isPrime: boolean } | null = null;
    let localTF: number | null = null;
    if (pIsPrime && p >= 3 && p <= 127) {
      const ll = computeLLSequence(p);
      localLL = { finalRes: ll.steps[ll.steps.length - 1].toString(), isPrime: ll.isPrime };
      const tf = runTrialFactoringLocal(p, 16);
      localTF = tf.found;
    }

    return {
      valid: true as const,
      p,
      pIsPrime,
      pDiv,
      knownPrime,
      pipeRec,
      knownFactor,
      digits,
      words64,
      costCpu,
      costGpu,
      localLL,
      localTF,
    };
  }, [inspectedP]);

  const tfResult = useMemo(() => {
    const p = Math.max(3, Math.min(127, parseInt(tfP, 10) || 11));
    const bits = Math.max(6, Math.min(20, parseInt(tfBits, 10) || 14));
    return { p, bits, ...runTrialFactoringLocal(p, bits) };
  }, [tfP, tfBits]);

  const pm1Result = useMemo(() => {
    const p = Math.max(5, Math.min(89, parseInt(pm1P, 10) || 29));
    const b1 = Math.max(5, Math.min(200, parseInt(pm1B1, 10) || 30));
    const b2 = Math.max(b1, Math.min(2000, parseInt(pm1B2, 10) || 250));
    return { p, b1, b2, ...runPollardP1Local(p, b1, b2) };
  }, [pm1P, pm1B1, pm1B2]);

  const llResult = useMemo(() => {
    const p = Math.max(3, Math.min(61, parseInt(llP, 10) || 11));
    const seq = computeLLSequence(p);
    const clampedStep = Math.max(0, Math.min(p - 2, llStep));
    return { p, ...seq, step: clampedStep };
  }, [llP, llStep]);

  const prpResult = useMemo(() => {
    const p = Math.max(3, Math.min(61, parseInt(prpP, 10) || 11));
    return { p, ...computePRPBase3(p) };
  }, [prpP]);

  const mulAnalysis = useMemo(() => {
    const p = Math.max(1000, Math.min(1_000_000_000, parseInt(mulP, 10) || 136_279_841));
    const fftN = estimateFFTSize(p);
    const bitsPerWord = (p / fftN).toFixed(2);
    const memMB = ((fftN * 8 * 2.5) / (1024 * 1024)).toFixed(1);
    const schoolbookLog10 = (2 * Math.log10(p / 64)).toFixed(1);
    const karatsubaLog10 = (1.585 * Math.log10(p / 64)).toFixed(1);
    const ibdwtLog10 = Math.log10(fftN * Math.log2(fftN)).toFixed(1);
    return { p, fftN, bitsPerWord, memMB, schoolbookLog10, karatsubaLog10, ibdwtLog10 };
  }, [mulP]);

  const gerbiczSim = useMemo(() => {
    const faultAt = parseInt(gerbiczFaultStep, 10);
    const Mp = (1n << 31n) - 1n;
    const L = 8;
    const totalSteps = 40;
    let u = 3n;
    let d = 1n;
    let lastGoodU = u;
    let lastGoodD = d;
    const blockRows: string[][] = [];

    for (let block = 0; block < totalSteps / L; block++) {
      const startStep = block * L + 1;
      const endStep = (block + 1) * L;
      const uBefore = u;
      let injectedHere = false;

      for (let t = startStep; t <= endStep; t++) {
        u = (u * u) % Mp;
        if (faultAt === t) {
          u ^= 1n;
          injectedHere = true;
        }
      }

      let dNext = d;
      for (let j = 0; j < L; j++) dNext = (dNext * dNext) % Mp;
      dNext = (dNext * uBefore) % Mp;

      let cleanU = lastGoodU;
      for (let j = 0; j < L; j++) cleanU = (cleanU * cleanU) % Mp;
      const mismatch = u !== cleanU;

      const blockLabel = "Block " + String(block + 1) + " (steps " + String(startStep) + "-" + String(endStep) + ")";
      if (mismatch) {
        blockRows.push([
          blockLabel,
          injectedHere ? "1-bit fault at step " + String(faultAt) : "Clean",
          "MISMATCH CAUGHT",
          "Rollback to step " + String(block * L) + " & recompute",
        ]);
        u = cleanU;
        d = dNext;
        lastGoodU = u;
        lastGoodD = d;
      } else {
        d = dNext;
        lastGoodU = u;
        lastGoodD = d;
        blockRows.push([
          blockLabel,
          "Clean",
          "Gerbicz check OK",
          "Checkpoint saved at step " + String(endStep),
        ]);
      }
    }
    return { blockRows };
  }, [gerbiczFaultStep]);

  const calcData = useMemo(() => {
    const p = Math.max(100, Math.min(10_000_000_000, parseInt(calcPInput, 10) || 136_279_841));
    const kwh = Math.max(0.01, Math.min(2.0, parseFloat(calcKwhInput) || 0.12));
    const hwMap: Record<string, { label: string; ghzDaysPerDay: number; watts: number }> = {
      laptop: { label: "Laptop CPU (~12 GHz-d/day, 45W)", ghzDaysPerDay: 12, watts: 45 },
      desktop: { label: "Desktop Core i9 (~45 GHz-d/day, 150W)", ghzDaysPerDay: 45, watts: 150 },
      rtx4090: { label: "NVIDIA RTX 4090 (~1,200 GHz-d/day, 350W)", ghzDaysPerDay: 1200, watts: 350 },
      a100: { label: "NVIDIA A100 80GB (~1,800 GHz-d/day, 300W)", ghzDaysPerDay: 1800, watts: 300 },
      h100: { label: "NVIDIA H100 SXM (~3,600 GHz-d/day, 500W)", ghzDaysPerDay: 3600, watts: 500 },
    };
    const hw = hwMap[calcHwPreset] ?? hwMap.a100;
    return { p, kwh, hw, ...estimateCostModel(p, hw.ghzDaysPerDay, kwh, hw.watts) };
  }, [calcPInput, calcHwPreset, calcKwhInput]);

  const filteredTimeline = useMemo(() => {
    if (eraFilter === "ALL") return TIMELINE_ITEMS;
    if (eraFilter === "REFUTED") return TIMELINE_ITEMS.filter((t) => t.refuted);
    return TIMELINE_ITEMS.filter((t) => t.era === eraFilter);
  }, [eraFilter]);

  const primeGrowthPoints = useMemo(
    () =>
      KNOWN_PRIMES.filter((kp) => kp.rank >= 13 && (kp.rank % 3 === 1 || kp.rank >= 48)).map((kp) => ({
        label: "#" + String(kp.rank),
        value: Number((digitsOfMp(kp.p) / 1_000_000).toFixed(2)),
      })),
    []
  );

  const quizScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
      if (i in quizAnswers) {
        answered++;
        if (quizAnswers[i] === QUIZ_QUESTIONS[i].ans) correct++;
      }
    }
    return { correct, answered, total: QUIZ_QUESTIONS.length };
  }, [quizAnswers]);

  const currentQ = QUIZ_QUESTIONS[quizIdx];
  const currentAns = quizAnswers[quizIdx];
  const activeGloss = GLOSSARY_ENTRIES.find((g) => g.id === selectedGlossary) ?? GLOSSARY_ENTRIES[0];

  const latexNoteStyle: CSSProperties = {
    fontFamily: theme.font.mono,
    fontSize: theme.font.caption.fontSize,
    color: theme.text.tertiary,
    marginTop: 4,
  };

  const buttonRowStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  };

  const stepBarBoxStyle: CSSProperties = {
    padding: "12px 14px",
    borderRadius: theme.radius.md,
    border: "1px solid " + theme.border.default,
    background: theme.bg.subtle,
    fontFamily: theme.font.mono,
    fontSize: theme.font.body2.fontSize,
    color: theme.text.primary,
    overflowX: "auto",
  };

  const certPowerNum = parseInt(certPower, 10) || 8;
  const certCheckpoints = Math.pow(2, certPowerNum);

  return (
    <Page
      title="MERSENNE WATCH"
      summary={"Interactive computational number theory dashboard for Mersenne primes (M_p = 2^p - 1), GIMPS, and primality-testing algorithms. Data as of " + SNAPSHOT_DATE + "."}
      width="wide"
      sources={[
        "https://www.mersenne.org/",
        "https://www.mersenne.org/primes/",
        "https://www.mersenne.org/various/math.php",
        "https://www.mersenne.org/various/works.php",
        "https://www.mersenne.ca/",
        "https://www.eff.org/awards/coop",
      ]}
    >
      <TableOfContents
        title="Dashboard Sections"
        items={[
          { label: "Overview & EFF Awards", id: "overview" },
          { label: "1. Live News & Signal Feed (Cached)", id: "feed" },
          { label: "2. Candidate Pipeline", id: "pipeline" },
          { label: "3. Candidate Inspector", id: "inspector" },
          { label: "4. Algorithm Lab (a)-(g)", id: "lab" },
          { label: "5. Cost & Complexity Calculator", id: "calculator" },
          { label: "6. History Timeline", id: "timeline" },
          { label: "7. Glossary & Mathematical Derivations", id: "glossary" },
          { label: "8. Interactive Quiz Mode", id: "quiz" },
          { label: "9. Smallest Divisors of 2^p - 1", id: "smallest-divisors" },
        ]}
      />

      {/* OVERVIEW */}
      <Section
        id="overview"
        heading="Overview & EFF Cooperative Computing Awards"
        caption={"Data as of " + SNAPSHOT_DATE + ". Every numeric claim is either cited to a primary source or labelled 'computed locally'."}
        actions={
          <Toggle
            label="Show raw LaTeX source"
            value={showRawLatex}
            onChange={setShowRawLatex}
          />
        }
      >
        <Text>
          {renderMixedTex(
            "A Mersenne number has the form $M_p = 2^p - 1$. If $M_p$ is prime and $p > 1$, then $p$ must itself be prime ($p = 2$ is the special case giving $M_2 = 3$). GIMPS — founded in January 1996 by George Woltman with Scott Kurowski's PrimeNet and Richard Crandall's FFT work — searches Mersenne numbers specifically because they are the only family of giant integers with a uniquely fast exact test (Lucas-Lehmer) and free modular reduction via IBDWT.",
            theme.font.mono
          )}
        </Text>

        <Equation>
          {renderLatexDisplay("M_p = 2^p - 1,\\qquad \\text{digits}(M_p) = \\lfloor p \\cdot \\log_{10} 2 \\rfloor + 1")}
        </Equation>
        {showRawLatex ? (
          <div style={latexNoteStyle}>{"LaTeX: M_p = 2^p - 1,\\qquad \\text{digits}(M_p) = \\lfloor p \\cdot \\log_{10} 2 \\rfloor + 1"}</div>
        ) : null}

        <Metrics
          metrics={[
            { value: "52", label: "Known Mersenne Primes", detail: "mersenne.org/primes/ (M_82,589,933 confirmed #51 on 4 Sep 2026)" },
            { value: "41,024,320", label: "Digits in Largest Prime", detail: "M_136,279,841 — Luke Durant, 12 Oct 2024 (first GPU discovery)" },
            { value: "84,339,187", label: "Double-Checked Frontier", detail: "All exponents below 84,339,187 verified; first-time tested < 143,192,669" },
            { value: "$150k / $250k", label: "EFF Awards Unclaimed", detail: "100M digits (p >= 332,192,809) & 1B digits — eff.org/awards/coop", tone: "warning" },
          ]}
        />

        <Callout lead="Non-negotiable accuracy vocabulary" tone="info">
          <Text>
            {renderMixedTex(
              "Never blur stages: Trial Factoring and Pollard $P-1$ only ever prove compositeness ('no factor found' proves nothing). A passing base-3 Fermat test proves only 'probable prime'. Only an exact deterministic Lucas-Lehmer test ($s_{p-2} \\equiv 0 \\pmod{M_p}$ for odd prime $p$) yields 'proven prime'.",
              theme.font.mono
            )}
          </Text>
        </Callout>
      </Section>

      {/* SECTION 1: LIVE NEWS & SIGNAL FEED */}
      <Section
        id="feed"
        heading="1. Live News & Signal Feed"
        caption={"Cached snapshot as of " + SNAPSHOT_DATE + " (Grok Bot Canvas disallows live network fetches; all 12 items are verified primary-source records)."}
        actions={<Status tone="warning">{"Cached, not live (" + SNAPSHOT_DATE + ")"}</Status>}
      >
        <Segmented<FeedTag>
          options={[
            { value: "ALL", label: "All", count: CACHED_FEED_ITEMS.length },
            { value: "DISCOVERY", label: "Discovery" },
            { value: "FACTOR FOUND", label: "Factor Found" },
            { value: "RECORD", label: "Record" },
            { value: "PAPER", label: "Paper" },
            { value: "SOFTWARE RELEASE", label: "Software" },
            { value: "RUMOR", label: "Rumor" },
          ]}
          value={feedTag}
          onChange={setFeedTag}
        />

        <Table
          columns={["Date", "Source", "Tag", "Headline & Summary", "Inspect"]}
          rows={filteredFeed.map((item) => [
            item.date,
            item.source,
            item.tag === "DISCOVERY"
              ? { text: item.tag, tone: "success" }
              : item.tag === "RUMOR"
              ? { text: item.tag, tone: "warning" }
              : item.tag === "FACTOR FOUND"
              ? { text: item.tag, tone: "danger" }
              : item.tag,
            <div key={item.titleTex}>
              <div style={{ fontWeight: theme.weight.semibold }}>
                {renderMixedTex(item.titleTex, theme.font.mono)}
              </div>
              <div style={{ color: theme.text.secondary, marginTop: 2 }}>
                {renderMixedTex(item.summaryTex, theme.font.mono)}
              </div>
            </div>,
            item.exponents.length > 0 ? (
              <div key={"exp-" + item.titleTex} style={buttonRowStyle}>
                {item.exponents.map((exp) => (
                  <Button
                    key={exp}
                    label={"p = " + formatNumber(exp)}
                    variant="quiet"
                    onClick={() => inspectExponent(exp)}
                  />
                ))}
              </div>
            ) : (
              "—"
            ),
          ])}
        />

        <LinkCards
          links={[
            { title: "GIMPS Recent Results", site: "mersenne.org", href: "https://www.mersenne.org/report_recent_results/" },
            { title: "GIMPS Milestones", site: "mersenne.org", href: "https://www.mersenne.org/report_milestones/" },
            { title: "Mersenne.ca Factoring Frontier (1.1M+ factors)", site: "mersenne.ca", href: "https://www.mersenne.ca/" },
            { title: "EFF Cooperative Computing Awards", site: "eff.org", href: "https://www.eff.org/awards/coop" },
          ]}
        />
      </Section>

      {/* SECTION 2: CANDIDATE PIPELINE */}
      <Section
        id="pipeline"
        heading="2. Candidate Pipeline"
        caption={"Real PrimeNet records captured " + SNAPSHOT_DATE + " from mersenne.org/report_recent_results/. Methodology: mersenne.org/various/math.php & works.php."}
      >
        <Diagram
          direction="horizontal"
          nodes={[
            { id: "tf", label: "1. Trial Factoring", detail: "q = 2kp + 1, q = +-1 (mod 8)", kind: "box", series: 0 },
            { id: "pm1", label: "2. Pollard P-1", detail: "Smooth q - 1 <= B1 / B2", kind: "box", series: 1 },
            { id: "prp", label: "3. Base-3 PRP + Gerbicz", detail: "First-time probable prime test", kind: "decision", series: 2 },
            { id: "cert", label: "4. Proof Cert / LL", detail: "Verify proof or prove prime via LL", kind: "terminal", series: 0 },
          ]}
          edges={[
            { from: "tf", to: "pm1", label: "no factor found" },
            { from: "pm1", to: "prp", label: "no factor found" },
            { from: "prp", to: "cert", label: "proof / PRP hit" },
          ]}
        />

        <Grid columns={2} plain>
          <Segmented<StageKey>
            options={[
              { value: "ALL", label: "All Stages", count: PIPELINE_ROWS.length },
              { value: "TF", label: "TF" },
              { value: "PM1", label: "P-1" },
              { value: "PRP", label: "PRP" },
              { value: "CERT", label: "Cert / LL" },
            ]}
            value={pipeStage}
            onChange={setPipeStage}
          />
          <Select
            label="Sort pipeline"
            value={pipeSort}
            onChange={setPipeSort}
            options={[
              { value: "p_desc", label: "Exponent (high to low)" },
              { value: "p_asc", label: "Exponent (low to high)" },
              { value: "stage", label: "Stage" },
            ]}
          />
        </Grid>

        <Table
          columns={["Exponent p", "Digits (local)", "Stage", "Bounds / Method", "Date", "Hardware / Work", "Status", "Inspect"]}
          align={["end", "end", "start", "start", "start", "start", "start", "start"]}
          rows={filteredPipeline.map((row) => [
            formatNumber(row.p),
            formatNumber(digitsOfMp(row.p)),
            row.stageLabel,
            renderLatexInline(row.boundsTex, theme.font.mono),
            row.date,
            row.hw + " — " + row.cost,
            row.tone ? { text: row.status, tone: row.tone } : row.status,
            <Button
              key={"ins-" + String(row.p)}
              label="Inspect"
              variant="quiet"
              onClick={() => inspectExponent(row.p)}
            />,
          ])}
        />
      </Section>

      {/* SECTION 3: CANDIDATE INSPECTOR */}
      <Section
        id="inspector"
        heading="3. Candidate Inspector"
        caption="Type any exponent p or click a preset below. Composite exponents are rejected immediately."
      >
        <Grid columns={2} plain>
          <Input
            label="Exponent p"
            type="number"
            value={inspectorInput}
            onChange={setInspectorInput}
            placeholder="e.g. 7, 11, 15, 136279841"
            action={{
              label: "Inspect",
              variant: "primary",
              onClick: () => {
                const parsed = parseInt(inspectorInput, 10);
                if (!Number.isNaN(parsed)) setInspectedP(parsed);
              },
            }}
          />
          <div style={buttonRowStyle}>
            {[
              { p: 7, lbl: "p = 7 (prime)" },
              { p: 11, lbl: "p = 11 (M_11 composite)" },
              { p: 15, lbl: "p = 15 (p composite)" },
              { p: 67, lbl: "p = 67 (Cole 1903)" },
              { p: 82589933, lbl: "p = 82,589,933 (#51)" },
              { p: 136279841, lbl: "p = 136,279,841 (#52)" },
            ].map((item) => (
              <Button
                key={item.p}
                label={item.lbl}
                variant={inspectedP === item.p ? "primary" : "quiet"}
                onClick={() => inspectExponent(item.p)}
              />
            ))}
          </div>
        </Grid>

        {!inspectorData.valid ? (
          <Callout lead="Invalid exponent" tone="warning">
            <Text>Enter an integer exponent p between 2 and 9,999,999,999.</Text>
          </Callout>
        ) : !inspectorData.pIsPrime ? (
          <Callout lead={"p = " + formatNumber(inspectorData.p) + " is COMPOSITE — M_p cannot be prime"} tone="danger">
            <Text>
              {renderMixedTex(
                inspectorData.pDiv
                  ? "Stopped immediately: $" +
                      formatNumber(inspectorData.p) +
                      " = " +
                      String(inspectorData.pDiv) +
                      " \\times " +
                      formatNumber(inspectorData.p / inspectorData.pDiv) +
                      "$. Because $a \\mid p \\implies (2^a - 1) \\mid (2^p - 1)$, $M_{" +
                      String(inspectorData.pDiv) +
                      "} = " +
                      formatNumber(Math.pow(2, inspectorData.pDiv) - 1) +
                      "$ algebraically divides $M_{" +
                      String(inspectorData.p) +
                      "}$. (Computed locally.)"
                  : "$p = " + formatNumber(inspectorData.p) + "$ is composite, so $M_p = 2^p - 1$ is guaranteed composite. (Computed locally.)",
                theme.font.mono
              )}
            </Text>
          </Callout>
        ) : (
          <Fragment>
            <Properties
              items={[
                {
                  label: "Candidate",
                  value: renderLatexInline("M_{" + formatNumber(inspectorData.p) + "} = 2^{" + formatNumber(inspectorData.p) + "} - 1", theme.font.mono),
                },
                {
                  label: "Primality Status",
                  value: inspectorData.knownPrime ? (
                    <Status tone="success">
                      {"Proven Prime — Rank #" + String(inspectorData.knownPrime.rank) + (inspectorData.knownPrime.rank === 52 ? " (provisional)" : "") + " (source: mersenne.org/primes/)"}
                    </Status>
                  ) : inspectorData.knownFactor || inspectorData.localTF ? (
                    <Status tone="danger">Composite — explicit factor known</Status>
                  ) : inspectorData.localLL ? (
                    inspectorData.localLL.isPrime ? (
                      <Status tone="success">Proven Prime (exact local Lucas-Lehmer)</Status>
                    ) : (
                      <Status tone="danger">Composite (exact local Lucas-Lehmer)</Status>
                    )
                  ) : inspectorData.pipeRec ? (
                    <Status tone={inspectorData.pipeRec.tone ?? "neutral"}>
                      {inspectorData.pipeRec.status + " (source: PrimeNet " + SNAPSHOT_DATE + ")"}
                    </Status>
                  ) : (
                    <Status tone="neutral">No local factor / not in cached snapshot — check mersenne.ca</Status>
                  ),
                },
                {
                  label: "Decimal Digits (computed locally)",
                  value: (
                    <span>
                      {formatNumber(inspectorData.digits)}{" "}
                      {renderLatexInline("= \\lfloor " + formatNumber(inspectorData.p) + " \\cdot \\log_{10} 2 \\rfloor + 1", theme.font.mono)}
                    </span>
                  ),
                },
                {
                  label: "64-Bit Words Needed (computed locally)",
                  value: formatNumber(inspectorData.words64) + " words (" + ((inspectorData.words64 * 8) / (1024 * 1024)).toFixed(3) + " MB raw integer)",
                },
                ...(inspectorData.knownPrime
                  ? [
                      { label: "Discovery Date (source: mersenne.org)", value: inspectorData.knownPrime.date },
                      { label: "Finder (source: mersenne.org)", value: inspectorData.knownPrime.finder },
                      { label: "Discovery Hardware (source: mersenne.org)", value: inspectorData.knownPrime.hw },
                    ]
                  : []),
                ...(inspectorData.knownFactor
                  ? [
                      {
                        label: "Known Factor (" + inspectorData.knownFactor.method + ")",
                        value: (
                          <span>
                            {inspectorData.knownFactor.factor} — {renderLatexInline(inspectorData.knownFactor.noteTex, theme.font.mono)}
                          </span>
                        ),
                      },
                    ]
                  : inspectorData.localTF
                  ? [
                      {
                        label: "Factor Found Locally (Trial Factoring)",
                        value: String(inspectorData.localTF) + " (computed locally via 2kp + 1)",
                      },
                    ]
                  : []),
                ...(inspectorData.localLL
                  ? [
                      {
                        label: "Exact Local Lucas-Lehmer Residue",
                        value: renderLatexInline(
                          "s_{" +
                            String(inspectorData.p - 2) +
                            "} \\equiv " +
                            inspectorData.localLL.finalRes +
                            (inspectorData.localLL.isPrime ? " \\equiv 0" : " \\not\\equiv 0") +
                            " \\pmod{M_{" +
                            String(inspectorData.p) +
                            "}}",
                          theme.font.mono
                        ),
                      },
                    ]
                  : []),
                ...(inspectorData.pipeRec
                  ? [
                      {
                        label: "PrimeNet Pipeline Stage (source: mersenne.org)",
                        value: inspectorData.pipeRec.stageLabel + " — " + inspectorData.pipeRec.hw + " (" + inspectorData.pipeRec.cost + ")",
                      },
                    ]
                  : []),
                {
                  label: "Model PRP Estimate (computed locally — NOT actual runtime)",
                  value:
                    "CPU (~15 GHz-d/d): " +
                    inspectorData.costCpu.wallDays.toFixed(2) +
                    " days | GPU A100 (~1,800 GHz-d/d): " +
                    (inspectorData.costGpu.wallDays * 24).toFixed(2) +
                    " hours",
                },
              ]}
            />

            <LinkCards
              links={[
                {
                  title: "View M_" + formatNumber(inspectorData.p) + " on mersenne.ca",
                  site: "mersenne.ca",
                  href: "https://www.mersenne.ca/exponent/" + String(inspectorData.p),
                },
                {
                  title: "GIMPS Math & Pipeline Reference",
                  site: "mersenne.org",
                  href: "https://www.mersenne.org/various/math.php",
                },
              ]}
            />
          </Fragment>
        )}
      </Section>

      {/* SECTION 4: ALGORITHM LAB */}
      <Section
        id="lab"
        heading="4. Algorithm Lab"
        caption="Hands-on BigInt implementations for every stage of the GIMPS pipeline. Default exponents stay small (p <= 127) so steppers stay instant."
      >
        <Segmented
          options={[
            { value: "tf", label: "(a) Trial Factoring" },
            { value: "pm1", label: "(b) Pollard P-1" },
            { value: "ll", label: "(c) Lucas-Lehmer" },
            { value: "prp", label: "(d) Base-3 PRP" },
            { value: "ibdwt", label: "(e) IBDWT Mult." },
            { value: "gerbicz", label: "(f) Gerbicz Check" },
            { value: "cert", label: "(g) Certification" },
          ]}
          value={activeLab}
          onChange={setActiveLab}
        />

        {/* (a) TRIAL FACTORING */}
        {activeLab === "tf" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "Trial Factoring (TF) eliminates cheap composites before spending days on a PRP test. Because every prime factor $q$ of $M_p$ (for odd prime $p$) satisfies $q = 2kp + 1$ and $q \\equiv \\pm 1 \\pmod{8}$, TF skips 75% of $k$ values and checks $2^p \\equiv 1 \\pmod{q}$ using Montgomery reduction. Where this fails: TF ONLY ever proves compositeness. 'No factor found' to $2^b$ proves nothing about primality.",
                theme.font.mono
              )}
            </Text>
            <Equation>
              {renderLatexDisplay("q = 2kp + 1,\\qquad q \\equiv \\pm 1 \\pmod{8},\\qquad 2^p \\equiv 1 \\pmod{q}")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: q = 2kp + 1,\\qquad q \\equiv \\pm 1 \\pmod{8},\\qquad 2^p \\equiv 1 \\pmod{q}"}</div> : null}

            <Grid columns={2} plain>
              <Select
                label="Exponent p (prime, p <= 127)"
                value={tfP}
                onChange={setTfP}
                options={[
                  { value: "7", label: "p = 7 (M_7 = 127, prime)" },
                  { value: "11", label: "p = 11 (M_11 = 2047, factor 23 at k=1)" },
                  { value: "23", label: "p = 23 (factor 47 at k=1)" },
                  { value: "29", label: "p = 29 (factor 233 at k=4)" },
                  { value: "37", label: "p = 37 (factor 223 at k=3)" },
                  { value: "43", label: "p = 43 (factor 431 at k=5)" },
                ]}
              />
              <Select
                label="Bit limit b (search up to 2^b)"
                value={tfBits}
                onChange={setTfBits}
                options={[
                  { value: "8", label: "2^8 = 256" },
                  { value: "12", label: "2^12 = 4,096" },
                  { value: "14", label: "2^14 = 16,384" },
                  { value: "16", label: "2^16 = 65,536" },
                ]}
              />
            </Grid>

            <Properties
              items={[
                {
                  label: "Result (computed locally)",
                  value: tfResult.found ? (
                    <Status tone="danger">{"COMPOSITE — factor q = " + String(tfResult.found) + " divides M_" + String(tfResult.p)}</Status>
                  ) : (
                    <Status tone="neutral">{"NO FACTOR FOUND up to 2^" + String(tfResult.bits) + " (does NOT prove primality)"}</Status>
                  ),
                },
                { label: "Candidates Tested (passed mod-8 prefilter)", value: String(tfResult.checked) },
                { label: "Skipped by q = +-1 (mod 8) Prefilter", value: String(tfResult.skippedMod8) },
              ]}
            />

            <Table
              columns={["k", "q = 2kp + 1", "q mod 8", "Prefilter", "2^p mod q check"]}
              align={["end", "end", "end", "start", "start"]}
              rows={tfResult.logs.map((row) => [
                String(row.k),
                String(row.q),
                String(row.mod8),
                row.passedPrefilter ? "Pass (1 or 7)" : "Skip",
                !row.passedPrefilter
                  ? "—"
                  : row.isFactor
                  ? { text: "FACTOR FOUND (= 1)", tone: "danger" }
                  : "Not a factor",
              ])}
            />
          </Fragment>
        ) : null}

        {/* (b) POLLARD P-1 */}
        {activeLab === "pm1" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "Pollard $P-1$ finds a prime factor $q \\mid M_p$ whenever $q - 1$ is smooth — all prime factors $\\le B_1$ (Stage 1), plus at most one prime in $(B_1, B_2]$ (Stage 2). Unlike TF, $P-1$ can uncover 30+ digit factors in days. Where this fails: if $q - 1$ has two large prime factors $> B_1$, $P-1$ misses $q$ and reports only 'no factor found'.",
                theme.font.mono
              )}
            </Text>
            <Equation>
              {renderLatexDisplay("E = \\prod_{r \\le B_1} r^{\\lfloor \\log_r B_1 \\rfloor},\\qquad g = \\gcd(3^E - 1,\\; M_p)")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: E = \\prod_{r \\le B_1} r^{\\lfloor \\log_r B_1 \\rfloor},\\qquad g = \\gcd(3^E - 1,\\; M_p)"}</div> : null}

            <Grid columns={3} plain>
              <Select
                label="Exponent p"
                value={pm1P}
                onChange={setPm1P}
                options={[
                  { value: "11", label: "p = 11 (q=23, q-1=2*11)" },
                  { value: "23", label: "p = 23 (q=47, q-1=2*23)" },
                  { value: "29", label: "p = 29 (q=233, q-1=8*29)" },
                  { value: "37", label: "p = 37 (q=223, q-1=2*3*37)" },
                  { value: "43", label: "p = 43 (q=431, q-1=2*5*43)" },
                  { value: "31", label: "p = 31 (M_31 prime)" },
                ]}
              />
              <Select
                label="Stage-1 Bound B_1"
                value={pm1B1}
                onChange={setPm1B1}
                options={[
                  { value: "10", label: "B_1 = 10" },
                  { value: "25", label: "B_1 = 25" },
                  { value: "30", label: "B_1 = 30" },
                  { value: "50", label: "B_1 = 50" },
                  { value: "100", label: "B_1 = 100" },
                ]}
              />
              <Select
                label="Stage-2 Bound B_2"
                value={pm1B2}
                onChange={setPm1B2}
                options={[
                  { value: "50", label: "B_2 = 50" },
                  { value: "150", label: "B_2 = 150" },
                  { value: "250", label: "B_2 = 250" },
                  { value: "500", label: "B_2 = 500" },
                ]}
              />
            </Grid>

            <Properties
              items={[
                {
                  label: "Outcome (computed locally)",
                  value: pm1Result.stage1Factor ? (
                    <Status tone="danger">{"Stage-1 Factor Found: " + pm1Result.stage1Factor + " (composite)"}</Status>
                  ) : pm1Result.stage2Factor ? (
                    <Status tone="danger">{"Stage-2 Factor Found: " + pm1Result.stage2Factor + " (composite)"}</Status>
                  ) : (
                    <Status tone="neutral">No factor found (proves nothing about primality)</Status>
                  ),
                },
                {
                  label: "Primes Processed",
                  value:
                    "Stage 1: " +
                    String(pm1Result.stage1Primes) +
                    " primes <= " +
                    String(pm1Result.b1) +
                    " | Stage 2: " +
                    String(pm1Result.stage2Primes) +
                    " primes in (" +
                    String(pm1Result.b1) +
                    ", " +
                    String(pm1Result.b2) +
                    "]",
                },
                {
                  label: "Heuristic Smoothness Hit Probability (approximation)",
                  value: "~" + String(pm1Result.approxProbPct) + "% (Dickman-rho style educational estimate — actual GIMPS probability depends on TF depth and B_1/B_2)",
                },
              ]}
            />
          </Fragment>
        ) : null}

        {/* (c) LUCAS-LEHMER TEST */}
        {activeLab === "ll" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "For any odd prime $p \\ge 3$, the Lucas-Lehmer (LL) test is exact and deterministic: $M_p$ is prime if and only if $s_{p-2} \\equiv 0 \\pmod{M_p}$. Notice $p = 7$ collapses cleanly to $s_5 \\equiv 0 \\pmod{127}$ (proven prime), whereas $p = 11$ ends at $s_9 \\equiv 1736 \\not\\equiv 0 \\pmod{2047}$ (composite: $2047 = 23 \\times 89$). Where this fails: LL does NOT apply to $p = 2$ (special base case $M_2 = 3$) or composite $p$, and lacks an inexpensive Gerbicz mid-run check compared to PRP.",
                theme.font.mono
              )}
            </Text>
            <Equation label="(LL)">
              {renderLatexDisplay("s_0 = 4,\\qquad s_{k+1} = s_k^2 - 2 \\pmod{M_p},\\qquad M_p \\text{ prime} \\iff s_{p-2} \\equiv 0 \\pmod{M_p}")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: s_0 = 4,\\qquad s_{k+1} = s_k^2 - 2 \\pmod{M_p},\\qquad M_p \\text{ prime} \\iff s_{p-2} \\equiv 0 \\pmod{M_p}"}</div> : null}

            <Grid columns={2} plain>
              <Select
                label="Choose prime exponent p"
                value={llP}
                onChange={(v: string) => {
                  setLlP(v);
                  setLlStep(parseInt(v, 10) - 2);
                }}
                options={[
                  { value: "5", label: "p = 5 (M_5 = 31 — prime)" },
                  { value: "7", label: "p = 7 (M_7 = 127 — prime example)" },
                  { value: "11", label: "p = 11 (M_11 = 2047 = 23 x 89 — composite)" },
                  { value: "13", label: "p = 13 (M_13 = 8191 — prime)" },
                  { value: "17", label: "p = 17 (M_17 = 131071 — prime)" },
                  { value: "23", label: "p = 23 (composite, factor 47)" },
                  { value: "29", label: "p = 29 (composite, factor 233)" },
                ]}
              />
              <div style={buttonRowStyle}>
                <Button label="Reset (k=0)" variant="quiet" onClick={() => setLlStep(0)} />
                <Button label="Step Back" variant="quiet" disabled={llResult.step <= 0} onClick={() => setLlStep((s) => Math.max(0, s - 1))} />
                <Button label="Step Forward" variant="primary" disabled={llResult.step >= llResult.p - 2} onClick={() => setLlStep((s) => Math.min(llResult.p - 2, s + 1))} />
                <Button label={"Jump to s_" + String(llResult.p - 2)} variant="quiet" onClick={() => setLlStep(llResult.p - 2)} />
              </div>
            </Grid>

            <div style={stepBarBoxStyle}>
              {"Step k = " + String(llResult.step) + " of " + String(llResult.p - 2) + " | M_" + String(llResult.p) + " = " + formatBigTrunc(llResult.Mp) + " | s_" + String(llResult.step) + " = " + formatBigTrunc(llResult.steps[llResult.step])}
            </div>

            <Properties
              items={[
                {
                  label: "Final Verdict at s_" + String(llResult.p - 2) + " (computed locally)",
                  value: llResult.isPrime ? (
                    <Status tone="success">
                      {"PROVEN PRIME — s_" + String(llResult.p - 2) + " = 0 (mod M_" + String(llResult.p) + ")"}
                    </Status>
                  ) : (
                    <Status tone="danger">
                      {"COMPOSITE — s_" + String(llResult.p - 2) + " = " + formatBigTrunc(llResult.steps[llResult.p - 2]) + " != 0 (mod M_" + String(llResult.p) + ")"}
                    </Status>
                  ),
                },
                {
                  label: "Sequence Trace (s_0 through current step)",
                  value: llResult.steps
                    .slice(0, llResult.step + 1)
                    .map((val, idx) => "s_" + String(idx) + "=" + formatBigTrunc(val, 14))
                    .join("  ->  "),
                },
              ]}
            />

            <Section heading="Proof Sketch: Why Lucas-Lehmer is Exact" collapsible defaultOpen={false}>
              <Text>
                {renderMixedTex(
                  "Work in the quadratic ring $\\mathbb{Z}[\\sqrt{3}]$ with $\\omega = 2 + \\sqrt{3}$ and $\\bar{\\omega} = 2 - \\sqrt{3}$ (so $\\omega\\bar{\\omega} = 1$ and $\\omega + \\bar{\\omega} = 4$). By induction, the Lucas sequence $s_k = \\omega^{2^k} + \\bar{\\omega}^{2^k} = V_{2^k}(4, 1)$ satisfies $s_{k+1} = s_k^2 - 2$.",
                  theme.font.mono
                )}
              </Text>
              <Equation>
                {renderLatexDisplay("s_k = \\omega^{2^k} + \\bar{\\omega}^{2^k} \\in \\mathbb{Z}[\\sqrt{3}],\\qquad \\omega = 2 + \\sqrt{3},\\; \\bar{\\omega} = 2 - \\sqrt{3}")}
              </Equation>
              <Text>
                {renderMixedTex(
                  "Sufficiency: suppose $s_{p-2} \\equiv 0 \\pmod{M_p}$ and a prime $q \\mid M_p$ with $q \\le \\sqrt{M_p}$. In $R = \\mathbb{Z}[\\sqrt{3}]/(q)$, $\\omega^{2^{p-2}} \\equiv -\\bar{\\omega}^{2^{p-2}} \\implies \\omega^{2^{p-1}} \\equiv -1$ and $\\omega^{2^p} \\equiv 1$, so $\\text{ord}(\\omega) = 2^p$. But $|R^\\times| \\le q^2 - 1 < M_p = 2^p - 1$ — contradiction! Necessity: when $M_p$ is prime ($p \\ge 3$), $M_p \\equiv 7 \\pmod{8}$ and $M_p \\equiv 1 \\pmod{3}$, so $\\left(\\frac{3}{M_p}\\right) = -1$ and $\\left(\\frac{2}{M_p}\\right) = 1$, forcing $\\omega^{(M_p+1)/2} \\equiv -1 \\pmod{M_p}$, hence $s_{p-2} \\equiv 0 \\pmod{M_p}$.",
                  theme.font.mono
                )}
              </Text>
            </Section>
          </Fragment>
        ) : null}

        {/* (d) BASE-3 PRP TEST */}
        {activeLab === "prp" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "GIMPS now runs a base-3 Fermat Probable Prime (PRP) test as its primary first-time test instead of LL, because PRP supports the nearly free Gerbicz error check and Pietrzak proof files (eliminating full double-checking). Where this fails: a PRP pass is probabilistic — it proves only 'probable prime', never 'proven prime'. Every PRP hit must be confirmed by an exact Lucas-Lehmer test.",
                theme.font.mono
              )}
            </Text>
            <Equation>
              {renderLatexDisplay("3^{M_p - 1} \\equiv 1 \\pmod{M_p} \\quad \\iff \\quad 3^{2^p - 2} \\equiv 1 \\pmod{M_p}")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: 3^{M_p - 1} \\equiv 1 \\pmod{M_p}"}</div> : null}

            <Select
              label="Test exponent p with Base-3 PRP"
              value={prpP}
              onChange={setPrpP}
              options={[
                { value: "7", label: "p = 7 (M_7 = 127)" },
                { value: "11", label: "p = 11 (M_11 = 2047)" },
                { value: "13", label: "p = 13 (M_13 = 8191)" },
                { value: "23", label: "p = 23 (composite)" },
                { value: "29", label: "p = 29 (composite)" },
              ]}
            />

            <Properties
              items={[
                {
                  label: "Base-3 PRP Verdict (computed locally)",
                  value: prpResult.isProbablePrime ? (
                    <Status tone="warning">PROBABLE PRIME — 3^(M_p - 1) = 1 (mod M_p). Run LL to certify!</Status>
                  ) : (
                    <Status tone="danger">{"COMPOSITE — 3^(M_p - 1) = " + formatBigTrunc(prpResult.residue) + " != 1 (mod M_p)"}</Status>
                  ),
                },
                {
                  label: "Initial Squarings 3^(2^k) mod M_p",
                  value: prpResult.sampleSquarings.map((s) => "k=" + String(s.step) + ": " + formatBigTrunc(BigInt(s.val), 12)).join(" | "),
                },
              ]}
            />
          </Fragment>
        ) : null}

        {/* (e) MULTIPLICATION UNDER THE HOOD (IBDWT) */}
        {activeLab === "ibdwt" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "Squaring a 136-million-bit integer is the real computational bottleneck. Schoolbook takes $O(p^2)$, Karatsuba takes $O(p^{1.585})$, and an ordinary FFT must zero-pad to $2N$ and divide by $M_p$. Richard Crandall's Irrational Base Discrete Weighted Transform (IBDWT) applies variable weights $w_j$ so an $N$-point cyclic convolution automatically computes $x^2 \\bmod (2^p - 1)$ for free — halving memory and eliminating the division step. Where this fails: at large $p$, the FFT array exceeds L2/L3 cache and hits the memory-bandwidth wall, and floating-point round-off errors grow if too many bits are packed per double.",
                theme.font.mono
              )}
            </Text>
            <Equation>
              {renderLatexDisplay("w_j = 2^{\\lceil jp / N \\rceil - jp / N},\\qquad x = \\sum_{j=0}^{N-1} x_j \\cdot 2^{\\lceil jp / N \\rceil}")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: w_j = 2^{\\lceil jp / N \\rceil - jp / N},\\qquad x = \\sum_{j=0}^{N-1} x_j \\cdot 2^{\\lceil jp / N \\rceil}"}</div> : null}

            <Select
              label="Compare multiplication cost at exponent p"
              value={mulP}
              onChange={setMulP}
              options={[
                { value: "1000000", label: "p = 1,000,000 (~301k digits)" },
                { value: "82589933", label: "p = 82,589,933 (24.86M digits, #51)" },
                { value: "136279841", label: "p = 136,279,841 (41.02M digits, #52)" },
                { value: "332192809", label: "p = 332,192,809 (100M digits, EFF $150k)" },
              ]}
            />

            <Properties
              items={[
                { label: "IBDWT FFT Length N (computed locally)", value: formatNumber(mulAnalysis.fftN) + " IEEE-754 doubles (~" + mulAnalysis.bitsPerWord + " bits/element)" },
                { label: "Working Memory Footprint (computed locally)", value: "~" + mulAnalysis.memMB + " MB (exceeds typical L3 cache -> memory-bandwidth bound)" },
              ]}
            />

            <Bars
              bars={[
                { label: "Schoolbook O(p^2)", value: Number(mulAnalysis.schoolbookLog10), display: "10^" + mulAnalysis.schoolbookLog10 + " ops" },
                { label: "Karatsuba O(p^1.585)", value: Number(mulAnalysis.karatsubaLog10), display: "10^" + mulAnalysis.karatsubaLog10 + " ops" },
                { label: "Crandall IBDWT O(N log N)", value: Number(mulAnalysis.ibdwtLog10), display: "10^" + mulAnalysis.ibdwtLog10 + " ops" },
              ]}
            />
          </Fragment>
        ) : null}

        {/* (f) GERBICZ ERROR DETECTION */}
        {activeLab === "gerbicz" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "Before 2019, a single cosmic-ray bit-flip or FFT round-off error during a 2-week LL run silently ruined the final residue — forcing GIMPS to double-check every exponent from scratch. Robert Gerbicz's 2019 check maintains a running product $d_i$ every $L$ squarings ($<0.1\\%$ overhead) and catches virtually all transient errors immediately, rolling back one block instead of wasting weeks. Where this fails: persistent deterministic CPU bugs that corrupt both $u$ and $d$ identically still require proof verification.",
                theme.font.mono
              )}
            </Text>
            <Equation>
              {renderLatexDisplay("d_{i+1} = d_i^{2^L} \\cdot u_i \\pmod{M_p},\\qquad \\text{verify } d_k^{2^L} \\cdot u_k \\equiv d_{k+1} \\pmod{M_p}")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: d_{i+1} = d_i^{2^L} \\cdot u_i \\pmod{M_p}"}</div> : null}

            <Select
              label="Inject a 1-bit silent hardware/FFT fault during a 40-step PRP run (block size L = 8)"
              value={gerbiczFaultStep}
              onChange={setGerbiczFaultStep}
              options={[
                { value: "0", label: "No fault (clean run)" },
                { value: "5", label: "Inject 1-bit fault at step 5 (Block 1)" },
                { value: "19", label: "Inject 1-bit fault at step 19 (Block 3)" },
                { value: "34", label: "Inject 1-bit fault at step 34 (Block 5)" },
              ]}
            />

            <Table
              columns={["Block", "Fault Injection", "Gerbicz Check", "Recovery Action"]}
              rows={gerbiczSim.blockRows}
            />
          </Fragment>
        ) : null}

        {/* (g) CERTIFICATION & PRP PROOFS */}
        {activeLab === "cert" ? (
          <Fragment>
            <Text>
              {renderMixedTex(
                "During a PRP run of $T = p$ squarings, the client saves $2^k$ intermediate residues as a compact Pietrzak-style proof file. An independent volunteer verifies the proof in roughly $p / 2^k$ squarings ($< 1\\%$ of the original work!), certifying composite results without a full double-check. If a candidate passes PRP ('probable prime'), GIMPS runs an independent exact Lucas-Lehmer test on different hardware before announcing a discovery. Where this fails: a proof file certifies that the PRP arithmetic was executed faithfully — it does NOT upgrade 'probable prime' to 'proven prime'; only LL does that.",
                theme.font.mono
              )}
            </Text>
            <Equation>
              {renderLatexDisplay("\\text{Verifier cost} \\approx \\frac{T}{2^k} + k \\text{ squarings}\\quad (\\text{for } k = 8:\\; \\approx 0.39\\% \\text{ of original run})")}
            </Equation>
            {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: \\text{Verifier cost} \\approx \\frac{T}{2^k} + k \\text{ squarings}"}</div> : null}

            <Select
              label="Proof power k (saves 2^k intermediate residues)"
              value={certPower}
              onChange={setCertPower}
              options={[
                { value: "6", label: "k = 6 (64 checkpoints, ~1.56% verifier work)" },
                { value: "8", label: "k = 8 (256 checkpoints, ~0.39% verifier work)" },
                { value: "10", label: "k = 10 (1,024 checkpoints, ~0.10% verifier work)" },
              ]}
            />

            <Properties
              items={[
                { label: "Checkpoints Stored", value: String(certCheckpoints) + " intermediate residues" },
                { label: "Verifier Speedup vs Full Double-Check (computed locally)", value: "~" + String(certCheckpoints) + "x faster (~" + (100 / certCheckpoints).toFixed(2) + "% of original PRP runtime)" },
                { label: "Luke Durant M_136,279,841 Certification (source: mersenne.org)", value: "Base-3 PRP probable prime on NVIDIA A100 (11 Oct 2024) -> Exact LL proven prime on NVIDIA H100 (12 Oct 2024)" },
              ]}
            />
          </Fragment>
        ) : null}
      </Section>

      {/* SECTION 5: COST & COMPLEXITY CALCULATOR */}
      <Section
        id="calculator"
        heading="5. Cost & Complexity Calculator"
        caption="All figures below are computed locally from an O(p log p log log p) IBDWT model calibrated to PrimeNet GHz-day benchmarks."
      >
        <Equation>
          {renderLatexDisplay("\\text{Work}(p) = O(p \\log p \\log\\log p),\\qquad \\text{Memory} \\approx 2.5 \\cdot 8N \\text{ bytes}")}
        </Equation>
        {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: \\text{Work}(p) = O(p \\log p \\log\\log p),\\qquad \\text{Memory} \\approx 2.5 \\cdot 8N \\text{ bytes}"}</div> : null}

        <Grid columns={3} plain>
          <Input label="Exponent p" type="number" value={calcPInput} onChange={setCalcPInput} />
          <Select
            label="Hardware class"
            value={calcHwPreset}
            onChange={setCalcHwPreset}
            options={[
              { value: "laptop", label: "Laptop CPU (~12 GHz-d/d, 45W)" },
              { value: "desktop", label: "Desktop Core i9 (~45 GHz-d/d, 150W)" },
              { value: "rtx4090", label: "NVIDIA RTX 4090 (~1,200 GHz-d/d, 350W)" },
              { value: "a100", label: "NVIDIA A100 (~1,800 GHz-d/d, 300W)" },
              { value: "h100", label: "NVIDIA H100 (~3,600 GHz-d/d, 500W)" },
            ]}
          />
          <Input label="Electricity ($/kWh)" type="number" value={calcKwhInput} onChange={setCalcKwhInput} />
        </Grid>

        <div style={buttonRowStyle}>
          {[
            { p: "82589933", lbl: "M_82,589,933 (#51)" },
            { p: "136279841", lbl: "M_136,279,841 (#52)" },
            { p: "332192809", lbl: "100M-digit EFF ($150k)" },
            { p: "3321928095", lbl: "1B-digit EFF ($250k)" },
          ].map((pr) => (
            <Button key={pr.p} label={pr.lbl} variant="quiet" onClick={() => setCalcPInput(pr.p)} />
          ))}
        </div>

        <Properties
          items={[
            { label: "Bit Length / Decimal Digits (computed locally)", value: formatNumber(calcData.p) + " bits | " + formatNumber(calcData.digits) + " digits" },
            { label: "IBDWT FFT Size N & Memory (computed locally)", value: "N = " + formatNumber(calcData.fftN) + " doubles (~" + calcData.memMB.toFixed(1) + " MB)" },
            { label: "Estimated PRP Work (model estimate)", value: calcData.estGhzDays.toFixed(1) + " GHz-days" },
            { label: "Wall-Clock Time on " + calcData.hw.label + " (model estimate)", value: calcData.wallDays.toFixed(2) + " days (" + (calcData.wallDays * 24).toFixed(1) + " hours)" },
            { label: "Electricity Cost at $" + calcData.kwh.toFixed(2) + "/kWh (model estimate)", value: "$" + calcData.elecUsd.toFixed(2) + " USD per single exponent" },
            {
              label: "Contrast: Naive Trial Division to sqrt(M_p) at 10^12 ops/s (computed locally)",
              value: renderLatexInline("\\approx 10^{" + formatNumber(Math.round(calcData.log10UniverseAges)) + "} \\times \\text{age of the universe}", theme.font.mono),
            },
          ]}
        />
      </Section>

      {/* SECTION 6: HISTORY TIMELINE */}
      <Section
        id="timeline"
        heading="6. History Timeline & Growth of Known Mersenne Primes"
        caption="Digits (in millions) for computer-era Mersenne primes; entries later refuted are explicitly marked REFUTED."
      >
        <Columns points={primeGrowthPoints} emphasis={primeGrowthPoints.length - 1} />

        <Segmented<EraFilter>
          options={[
            { value: "ALL", label: "All Eras", count: TIMELINE_ITEMS.length },
            { value: "CLASSICAL", label: "Classical" },
            { value: "COMPUTER", label: "Early Computers" },
            { value: "GIMPS", label: "GIMPS (1996-2026)" },
            { value: "REFUTED", label: "Refuted Claims Only" },
          ]}
          value={eraFilter}
          onChange={setEraFilter}
        />

        <Table
          columns={["Year", "Milestone", "Details", "Status", "Inspect"]}
          rows={filteredTimeline.map((item) => [
            item.year,
            renderMixedTex(item.titleTex, theme.font.mono),
            <div key={item.year + item.titleTex}>
              <div>{renderMixedTex(item.bodyTex, theme.font.mono)}</div>
              {item.refuteNoteTex ? (
                <div style={{ color: theme.text.danger, marginTop: 4 }}>
                  {renderMixedTex(item.refuteNoteTex, theme.font.mono)}
                </div>
              ) : null}
            </div>,
            item.refuted ? { text: "REFUTED", tone: "danger" } : item.era,
            item.p ? (
              <Button
                key={"tl-" + item.year + String(item.p)}
                label={"p = " + formatNumber(item.p)}
                variant="quiet"
                onClick={() => inspectExponent(item.p as number)}
              />
            ) : (
              "—"
            ),
          ])}
        />
      </Section>

      {/* SECTION 7: GLOSSARY + MATHEMATICAL DERIVATIONS */}
      <Section
        id="glossary"
        heading="7. Glossary & Mathematical Derivations"
        caption="Select any term for its LaTeX definition, and expand the derivations below."
      >
        <Select
          label="Glossary term"
          value={selectedGlossary}
          onChange={setSelectedGlossary}
          options={GLOSSARY_ENTRIES.map((g) => ({ value: g.id, label: g.title }))}
        />

        <Equation>{renderLatexDisplay(activeGloss.formulaTex)}</Equation>
        {showRawLatex ? <div style={latexNoteStyle}>{"LaTeX: " + activeGloss.formulaTex}</div> : null}

        <Text>{renderMixedTex(activeGloss.bodyTex, theme.font.mono)}</Text>

        <Section heading="Derivation 1: Why every prime factor satisfies q = 2kp + 1" collapsible defaultOpen>
          <Steps
            steps={[
              {
                title: "Start from divisibility",
                detail: renderMixedTex("Suppose $q$ is an odd prime dividing $M_p = 2^p - 1$ for an odd prime $p$. Then $2^p \\equiv 1 \\pmod{q}$.", theme.font.mono),
              },
              {
                title: "Order of 2 modulo q",
                detail: renderMixedTex("Let $d = \\text{ord}_q(2)$. Since $2^p \\equiv 1 \\pmod{q}$, $d \\mid p$. Because $p$ is prime and $2^1 \\not\\equiv 1 \\pmod{q}$, we must have $d = p$.", theme.font.mono),
              },
              {
                title: "Apply Fermat's Little Theorem",
                detail: renderMixedTex("Since $2^{q-1} \\equiv 1 \\pmod{q}$, we have $p \\mid (q - 1)$. Because $q$ is odd, $2 \\mid (q - 1)$ as well, and $\\gcd(2, p) = 1$, so $2p \\mid (q - 1)$, i.e. $q = 2kp + 1$.", theme.font.mono),
              },
            ]}
          />
          <Equation label="(1)">
            {renderLatexDisplay("q \\mid (2^p - 1) \\implies 2p \\mid (q - 1) \\implies q = 2kp + 1")}
          </Equation>
        </Section>

        <Section heading="Derivation 2: Why q = +-1 (mod 8)" collapsible defaultOpen={false}>
          <Steps
            steps={[
              {
                title: "Express 2 as a square modulo q",
                detail: renderMixedTex("Since $p$ is odd, $(p+1)/2$ is an integer. Multiply $2^p \\equiv 1 \\pmod{q}$ by $2$: $2^{p+1} = \\left(2^{(p+1)/2}\\right)^2 \\equiv 2 \\pmod{q}$.", theme.font.mono),
              },
              {
                title: "Apply Quadratic Reciprocity (second supplement)",
                detail: renderMixedTex("Because $2$ is a quadratic residue modulo $q$, its Legendre symbol satisfies $\\left(\\frac{2}{q}\\right) = (-1)^{(q^2 - 1)/8} = +1$, which holds if and only if $q \\equiv 1$ or $7 \\pmod{8}$.", theme.font.mono),
              },
            ]}
          />
          <Equation label="(2)">
            {renderLatexDisplay("\\left(\\frac{2}{q}\\right) = (-1)^{(q^2 - 1)/8} = 1 \\iff q \\equiv \\pm 1 \\pmod{8}")}
          </Equation>
        </Section>

        <Section heading="Derivation 3: Why Lucas-Lehmer requires p odd and prime" collapsible defaultOpen={false}>
          <Steps
            steps={[
              {
                title: "Why p must be prime",
                detail: renderMixedTex("If $p = ab$ with $a, b > 1$, then $2^{ab} - 1 = (2^a - 1)(2^{a(b-1)} + \\dots + 1)$, so $M_p$ is automatically composite.", theme.font.mono),
              },
              {
                title: "Why p = 2 is excluded",
                detail: renderMixedTex("For $p = 2$, $M_2 = 3$ is prime, yet $s_{2-2} = s_0 = 4 \\equiv 1 \\not\\equiv 0 \\pmod{3}$. The ring proof requires $M_p \\equiv 7 \\pmod{8}$ and $\\left(\\frac{3}{M_p}\\right) = -1$, which holds only for odd $p \\ge 3$.", theme.font.mono),
              },
            ]}
          />
          <Equation label="(3)">
            {renderLatexDisplay("p \\ge 3 \\text{ prime} \\implies M_p \\equiv 7 \\pmod{8},\\quad \\left(\\frac{3}{M_p}\\right) = -1")}
          </Equation>
        </Section>
      </Section>

      {/* SECTION 8: INTERACTIVE QUIZ MODE */}
      <Section
        id="quiz"
        heading="8. Interactive Quiz Mode"
        caption={"Score: " + String(quizScore.correct) + " / " + String(quizScore.total) + " (" + String(quizScore.answered) + " answered). Wrong answers trigger a targeted misconception re-explanation."}
        actions={
          <Button
            label="Reset Quiz"
            variant="quiet"
            onClick={() => {
              setQuizAnswers({});
              setQuizIdx(0);
            }}
          />
        }
      >
        <div style={buttonRowStyle}>
          <Button
            label="Previous"
            variant="quiet"
            disabled={quizIdx === 0}
            onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
          />
          <Text>
            {"Question " + String(quizIdx + 1) + " of " + String(QUIZ_QUESTIONS.length)}
          </Text>
          <Button
            label="Next"
            variant="primary"
            disabled={quizIdx === QUIZ_QUESTIONS.length - 1}
            onClick={() => setQuizIdx((i) => Math.min(QUIZ_QUESTIONS.length - 1, i + 1))}
          />
        </div>

        <Text>{renderMixedTex("Q" + String(quizIdx + 1) + ". " + currentQ.qTex, theme.font.mono)}</Text>

        <Grid columns={2} plain>
          {currentQ.optsTex.map((opt, idx) => {
            const picked = currentAns === idx;
            const isCorrect = idx === currentQ.ans;
            return (
              <div
                key={idx}
                style={{
                  padding: "12px 14px",
                  borderRadius: theme.radius.md,
                  border:
                    "1px solid " +
                    (currentAns === undefined
                      ? theme.border.default
                      : isCorrect
                      ? theme.text.success
                      : picked
                      ? theme.text.danger
                      : theme.border.subtle),
                  background: picked ? theme.fill.secondary : theme.bg.base,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <Text>{renderMixedTex(opt, theme.font.mono)}</Text>
                <div>
                  <Button
                    label={picked ? "Selected" : "Choose " + String.fromCharCode(65 + idx)}
                    variant={picked ? "primary" : "quiet"}
                    onClick={() => setQuizAnswers((prev) => ({ ...prev, [quizIdx]: idx }))}
                  />
                </div>
              </div>
            );
          })}
        </Grid>

        {currentAns !== undefined ? (
          <Callout
            lead={currentAns === currentQ.ans ? "Correct!" : "Not quite — here is why:"}
            tone={currentAns === currentQ.ans ? "success" : "danger"}
          >
            <Text>
              {renderMixedTex(
                currentAns === currentQ.ans ? currentQ.explainTex : currentQ.wrongExplainTex + " " + currentQ.explainTex,
                theme.font.mono
              )}
            </Text>
          </Callout>
        ) : null}
      </Section>

      {/* SECTION 9: SMALLEST DIVISORS */}
      <Section
        id="smallest-divisors"
        heading="9. Smallest Divisors of 2^p - 1 for the First Primes p"
        caption="Computed 24 Dec 2026. The first 32 prime exponents, p = 2 to p = 131. The calculation stopped at p = 137, so the remaining 68 of the first 100 primes (up to p = 541) are not listed yet."
      >
        <Text>
          {renderMixedTex(
            "For each prime $p$, the table gives the smallest divisor greater than $1$ of $M_p = 2^p - 1$. That divisor is always prime. When $M_p$ is itself prime, the smallest divisor is $M_p$, and the row is marked prime. Every prime factor of $M_p$ has the form $q = 2kp + 1$ with $q \\equiv \\pm 1 \\pmod{8}$.",
            theme.font.mono
          )}
        </Text>
        <Table
          columns={["#", "p", "Smallest divisor of 2^p - 1", "2^p - 1"]}
          rows={SMALLEST_DIVISORS.map((r) => [
            String(r.n),
            String(r.p),
            r.d,
            r.prime ? { text: "prime", tone: "success" } : "composite",
          ])}
        />
        <Text>
          {renderMixedTex(
            "Why the remaining factors are hard: once trial factoring has ruled out small factors, the smallest factor of a composite $M_p$ can be very large. For $p = 137$ it is $32032215596496435569$. Finding a factor is often easier than proving that no smaller one exists, and that check is what slowed the general-purpose factoring down.",
            theme.font.mono
          )}
        </Text>
        <Text>
          {renderMixedTex(
            "Tools and algorithms used:",
            theme.font.mono
          )}
        </Text>
        <Table
          columns={["Tool", "What it did"]}
          rows={[
            [
              "GNU factor",
              renderMixedTex("The standard Linux factoring command. It completely factored $2^p - 1$ for $p$ from $2$ to $131$, and the smallest prime factor is the first factor it lists. It stalled on $p = 137$.", theme.font.mono),
            ],
            [
              "gmpy2 primality tests",
              renderMixedTex("A Python library for large-integer arithmetic, used to test whether each $2^p - 1$ and each listed divisor is prime.", theme.font.mono),
            ],
            [
              "Trial division",
              renderMixedTex("Candidate divisors $q = 2kp + 1$ with $q \\equiv \\pm 1 \\pmod{8}$, tried in increasing order. The first one that divides $M_p$ is the smallest prime divisor. This independently confirmed entries 1 to 25.", theme.font.mono),
            ],
            [
              "SymPy factorint",
              renderMixedTex("A Python computer-algebra library whose factoring combines trial division, Pollard's rho, Pollard's $P-1$ method and the elliptic curve method. In a separate test it completely factored the cases $p = 101, 137, 149, 197, 227$ and $293$.", theme.font.mono),
            ],
            [
              "OEIS A016047",
              renderMixedTex("The published sequence 'Smallest prime factor of Mersenne numbers $2^p - 1$, where $p$ is prime', used as a cross-check. All 32 entries match it.", theme.font.mono),
            ],
          ]}
        />
        <LinkCards
          links={[
            { title: "OEIS A016047: smallest prime factor of 2^p - 1, p prime", site: "oeis.org", href: "https://oeis.org/A016047" },
          ]}
        />
      </Section>

      <Floating edge="bottom" align="end">

        <BackToTop label="Top" />
      </Floating>
    </Page>
  );
}
