import type {
  GerbiczResult,
  IsPrimeResult,
  LlResult,
  Pm1Result,
  PrpResult,
  TfResult,
  WorkerRequest,
  WorkerResponse,
  WorkerTaskType,
} from "./types";

interface Pending {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
}

const mwWorker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
let mwReqId = 0;
const mwPending = new Map<number, Pending>();

mwWorker.onmessage = (e: MessageEvent<WorkerResponse>) => {
  const message = e.data;
  const pending = mwPending.get(message.id);
  if (!pending) return;
  mwPending.delete(message.id);
  if (message.ok) pending.resolve(message.result);
  else pending.reject(new Error(message.error));
};

function postTask(type: WorkerTaskType, payload: Record<string, number>): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const id = ++mwReqId;
    mwPending.set(id, { resolve, reject });
    const request: WorkerRequest = { id, type, payload };
    mwWorker.postMessage(request);
  });
}

export async function runTrialFactoringTask(p: number, bitLimit: number): Promise<TfResult> {
  return (await postTask("tf", { p, bitLimit })) as TfResult;
}

export async function runPollardTask(p: number, B1: number, B2: number): Promise<Pm1Result> {
  return (await postTask("pm1", { p, B1, B2 })) as Pm1Result;
}

export async function runLucasLehmerTask(p: number): Promise<LlResult> {
  return (await postTask("ll", { p })) as LlResult;
}

export async function runPrpTask(p: number): Promise<PrpResult> {
  return (await postTask("prp", { p })) as PrpResult;
}

export async function runGerbiczTask(p: number, errStep: number): Promise<GerbiczResult> {
  return (await postTask("gerbicz", { p, errStep })) as GerbiczResult;
}

export async function runIsPrimeTask(p: number): Promise<IsPrimeResult> {
  return (await postTask("isPrime", { p })) as IsPrimeResult;
}
