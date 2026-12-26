export type ThemeName = "dark" | "light";

export type FeedTag =
  | "DISCOVERY"
  | "RECORD"
  | "FACTOR FOUND"
  | "SOFTWARE RELEASE"
  | "PAPER"
  | "RUMOR";

export type PipelineStage = "TF" | "PM1" | "PRP" | "CERT";

export type PipelineStatus =
  | "no factor found"
  | "factor found (composite)"
  | "composite (C-PRP)"
  | "certified composite"
  | "probable prime"
  | "proven prime";

export type BadgeClass = "b-prime" | "b-prp" | "b-comp" | "b-nf" | "b-info" | "b-muted";

export type LabId = "tf" | "pm1" | "ll" | "prp" | "mul" | "gerbicz" | "cert";

export type TimelineEra = "CLASSICAL" | "COMPUTER" | "GIMPS";

export interface KnownPrime {
  rank: number;
  p: number;
  date: string;
  finder: string;
  hw: string;
}

export interface FeedSource {
  id: string;
  name: string;
  url: string;
  expectedCors: string;
}

export interface FeedItem {
  source: string;
  date: string;
  tag: FeedTag;
  title: string;
  summary: string;
  url: string;
  exponents: number[];
}

export interface PipelineRow {
  p: number;
  stage: PipelineStage;
  stageLabel: string;
  bounds: string;
  date: string;
  hw: string;
  cost: string;
  status: PipelineStatus;
  badge: BadgeClass;
  factor: string | null;
  residue?: string;
  sourceUrl: string;
}

export interface TimelineItem {
  year: string;
  era: TimelineEra;
  title: string;
  body: string;
  p: number | null;
  refuted: boolean;
  refuteNote?: string;
}

export interface GlossaryEntry {
  title: string;
  body: string;
}

export interface QuizQuestion {
  q: string;
  opts: string[];
  ans: number;
  explain: string;
  wrongExplain: string;
}

export interface SmallestDivisorRow {
  n: number;
  p: number;
  divisor: string;
  kind: "prime" | "composite";
}

export interface PipelineSort {
  key: string;
  dir: 1 | -1;
}

export interface AppState {
  theme: ThemeName | null;
  lastExponent: number;
  feedTag: "ALL" | FeedTag;
  pipelineStage: "ALL" | PipelineStage;
  pipelineSort: PipelineSort;
  pipelineCompositeOnly: boolean;
  smallestCompositeOnly: boolean;
  activeLab: LabId;
  quizAnswers: Record<string, number>;
  collapsed: Record<string, boolean>;
}

export interface TfResult {
  p: number;
  bitLimit: number;
  tested: number;
  skippedMod8: number;
  factorFound: string | null;
  factorK: string | null;
  ms: number;
  logs: string[];
}

export interface Pm1Result {
  p: number;
  B1: number;
  B2: number;
  factor: string | null;
  stageFound: string | null;
  trivial: boolean;
  ms: number;
  logs: string[];
}

export interface LlStep {
  k: number;
  s: string;
  ratio: number;
}

export interface LlResult {
  p: number;
  Mp: string;
  isPrime: boolean;
  finalResidue: string;
  steps: LlStep[];
  ms: number;
}

export interface PrpResult {
  p: number;
  passed: boolean;
  residue: string;
  ms: number;
  logs: string[];
}

export interface GerbiczResult {
  p: number;
  errStep: number;
  caughtAt: number | null;
  passedClean: boolean;
  unguardedPassed: boolean;
  finalProtected: string;
  finalUnguarded: string;
  ms: number;
  logs: string[];
}

export interface IsPrimeResult {
  p: number;
  isPrime: boolean;
}

export type WorkerTaskType = "tf" | "pm1" | "ll" | "prp" | "gerbicz" | "isPrime";

export interface WorkerRequest {
  id: number;
  type: WorkerTaskType;
  payload: Record<string, number>;
}

export interface WorkerSuccess {
  id: number;
  ok: true;
  result: unknown;
}

export interface WorkerFailure {
  id: number;
  ok: false;
  error: string;
}

export type WorkerResponse = WorkerSuccess | WorkerFailure;
