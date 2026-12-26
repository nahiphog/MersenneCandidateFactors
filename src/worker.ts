import type {
  GerbiczResult,
  IsPrimeResult,
  LlResult,
  LlStep,
  Pm1Result,
  PrpResult,
  TfResult,
  WorkerRequest,
  WorkerResponse,
} from "./types";

function bitLength(n: bigint): number {
  return n === 0n ? 0 : n.toString(2).length;
}

class MontgomeryCtx {
  readonly n: bigint;
  readonly rBits: bigint;
  readonly R: bigint;
  readonly mask: bigint;
  readonly nPrime: bigint;
  readonly r2: bigint;
  readonly oneM: bigint;

  constructor(n: bigint) {
    this.n = n;
    this.rBits = BigInt(bitLength(n));
    this.R = 1n << this.rBits;
    this.mask = this.R - 1n;
    let inv = 1n;
    for (let k = 1n; k < this.rBits; k <<= 1n) {
      inv = (inv * (2n - n * inv)) & this.mask;
    }
    this.nPrime = (this.R - inv) & this.mask;
    this.r2 = (this.R * this.R) % n;
    this.oneM = this.redc(this.r2);
  }

  redc(T: bigint): bigint {
    const m = ((T & this.mask) * this.nPrime) & this.mask;
    let t = (T + m * this.n) >> this.rBits;
    if (t >= this.n) t -= this.n;
    return t;
  }

  toMont(a: bigint): bigint {
    const x = ((a % this.n) + this.n) % this.n;
    return this.redc(x * this.r2);
  }

  fromMont(aM: bigint): bigint {
    return this.redc(aM);
  }

  mul(aM: bigint, bM: bigint): bigint {
    return this.redc(aM * bM);
  }

  pow(base: bigint, exp: bigint): bigint {
    let res = this.oneM;
    let b = this.toMont(base);
    let e = exp;
    while (e > 0n) {
      if (e & 1n) res = this.mul(res, b);
      b = this.mul(b, b);
      e >>= 1n;
    }
    return this.fromMont(res);
  }
}

function gcdBig(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

function modMp(x: bigint, p: number, Mp: bigint): bigint {
  const bp = BigInt(p);
  while (x > Mp) {
    x = (x & Mp) + (x >> bp);
  }
  return x === Mp ? 0n : x;
}

function isPrimeSmall(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }
  const ctx = new MontgomeryCtx(n);
  const bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const a of bases) {
    if (a >= n) continue;
    let x = ctx.pow(a, d);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

function smallSieve(limit: number): number[] {
  const isComp = new Uint8Array(limit + 1);
  const primes: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (!isComp[i]) {
      primes.push(i);
      for (let j = i * i; j <= limit; j += i) isComp[j] = 1;
    }
  }
  return primes;
}

function runTrialFactoring(pNum: number, bitLimit: number): TfResult {
  const t0 = performance.now();
  const p = BigInt(pNum);
  const maxQ = 1n << BigInt(bitLimit);
  const logs: string[] = [];
  let tested = 0;
  let skippedMod8 = 0;
  let factorFound: string | null = null;
  let factorK: string | null = null;

  for (let k = 1n; ; k++) {
    const q = 2n * k * p + 1n;
    if (q >= maxQ) break;
    const mod8 = q & 7n;
    if (mod8 !== 1n && mod8 !== 7n) {
      skippedMod8++;
      if (logs.length < 18) {
        logs.push("k=" + k + " -> q=" + q + " (q mod 8 = " + mod8 + ") -- SKIPPED by +-1 mod 8 filter");
      }
      continue;
    }
    if (q > 3n && (q % 3n === 0n || (q > 5n && q % 5n === 0n) || (q > 7n && q % 7n === 0n))) {
      continue;
    }
    tested++;
    const ctx = new MontgomeryCtx(q);
    const rem = ctx.pow(2n, p);
    if (logs.length < 28) {
      logs.push(
        "k=" +
          k +
          " -> q=2*" +
          k +
          "*" +
          p +
          "+1 = " +
          q +
          " (mod 8 = " +
          mod8 +
          "): 2^" +
          p +
          " mod " +
          q +
          " = " +
          rem +
          (rem === 1n ? " <- FACTOR FOUND!" : ""),
      );
    }
    if (rem === 1n) {
      factorFound = q.toString();
      factorK = k.toString();
      break;
    }
    if (tested >= 80000) {
      logs.push("Stopped at 80,000 candidates to keep browser responsive.");
      break;
    }
  }
  const ms = +(performance.now() - t0).toFixed(2);
  return { p: pNum, bitLimit, tested, skippedMod8, factorFound, factorK, ms, logs };
}

function runPollardPM1(pNum: number, B1: number, B2: number): Pm1Result {
  const t0 = performance.now();
  const Mp = (1n << BigInt(pNum)) - 1n;
  const ctx = new MontgomeryCtx(Mp);
  const primes = smallSieve(Math.max(B1, B2));
  const logs: string[] = [];

  let a = ctx.pow(3n, 2n * BigInt(pNum));
  logs.push("Init: a = 3^(2p) mod M_" + pNum + " (exploiting 2p | q-1 for free)");

  let s1Primes = 0;
  for (const r of primes) {
    if (r > B1) break;
    let pk = r;
    while (pk * r <= B1) pk *= r;
    a = ctx.pow(a, BigInt(pk));
    s1Primes++;
  }
  let g = gcdBig(a - 1n, Mp);
  logs.push(
    "Stage 1 done (B1=" +
      B1 +
      ", " +
      s1Primes +
      " prime powers). gcd(a - 1, M_" +
      pNum +
      ") = " +
      (g === 1n ? "1 (no factor yet)" : g.toString()),
  );

  let factor: string | null = null;
  let stageFound: string | null = null;
  if (g > 1n && g < Mp) {
    factor = g.toString();
    stageFound = "Stage 1";
  } else if (g === Mp) {
    logs.push("Trivial gcd = M_p (all prime factors simultaneously B1-smooth; lower B1 to split them).");
  } else if (B2 > B1) {
    let prod = 1n;
    let checkedS2 = 0;
    for (const s of primes) {
      if (s <= B1) continue;
      if (s > B2) break;
      const b = ctx.pow(a, BigInt(s));
      prod = (prod * (b - 1n)) % Mp;
      checkedS2++;
      if (checkedS2 % 25 === 0) {
        g = gcdBig(prod, Mp);
        if (g > 1n && g < Mp) {
          factor = g.toString();
          stageFound = "Stage 2 (around prime s <= " + s + ")";
          logs.push("Stage 2 hit at s <= " + s + ": factor = " + factor);
          break;
        }
      }
    }
    if (!factor) {
      g = gcdBig(prod, Mp);
      if (g > 1n && g < Mp) {
        factor = g.toString();
        stageFound = "Stage 2 (B2=" + B2 + ")";
        logs.push("Stage 2 hit: factor = " + factor);
      } else {
        logs.push("Stage 2 done (" + checkedS2 + " primes in (" + B1 + ", " + B2 + "]): no factor found.");
      }
    }
  }
  const ms = +(performance.now() - t0).toFixed(2);
  return { p: pNum, B1, B2, factor, stageFound, trivial: g === Mp, ms, logs };
}

function runLLSequence(pNum: number): LlResult {
  const t0 = performance.now();
  const Mp = (1n << BigInt(pNum)) - 1n;
  const maxValForRatio = Mp < 1n << 52n ? Number(Mp) : null;
  const steps: LlStep[] = [{ k: 0, s: "4", ratio: maxValForRatio !== null ? 4 / maxValForRatio : 0 }];
  let s = 4n;
  for (let k = 1; k <= pNum - 2; k++) {
    s = modMp(s * s - 2n, pNum, Mp);
    let ratio: number;
    if (maxValForRatio !== null) {
      ratio = Number(s) / maxValForRatio;
    } else {
      const shift = BigInt(pNum - 48);
      ratio = Number(s >> shift) / Number(Mp >> shift);
    }
    steps.push({ k, s: s.toString(), ratio });
  }
  const isPrime = s === 0n;
  const ms = +(performance.now() - t0).toFixed(2);
  return { p: pNum, Mp: Mp.toString(), isPrime, finalResidue: s.toString(), steps, ms };
}

function runPRP(pNum: number): PrpResult {
  const t0 = performance.now();
  const Mp = (1n << BigInt(pNum)) - 1n;
  let x = 3n;
  const logs = ["Start: x_0 = 3 (mod M_" + pNum + ")"];
  for (let k = 1; k <= pNum; k++) {
    x = modMp(x * x, pNum, Mp);
    if (k <= 8 || k >= pNum - 3) {
      const s = x.toString();
      logs.push(
        "k=" +
          k +
          ": 3^(2^" +
          k +
          ") mod M_" +
          pNum +
          " = " +
          (s.length > 42 ? s.slice(0, 20) + "..." + s.slice(-16) : s),
      );
    } else if (k === 9) {
      logs.push("  ... (" + (pNum - 12) + " intermediate squarings) ...");
    }
  }
  const passed = x === 9n;
  const ms = +(performance.now() - t0).toFixed(2);
  return { p: pNum, passed, residue: x.toString(), ms, logs };
}

function runGerbiczSim(pNum: number, errStep: number): GerbiczResult {
  const t0 = performance.now();
  const Mp = (1n << BigInt(pNum)) - 1n;
  const B = Math.max(4, Math.min(8, Math.floor(pNum / 4)));
  const logs = [
    "Simulating Base-3 PRP on M_" +
      pNum +
      " with block size B = " +
      B +
      ", glitch at step " +
      (errStep >= 0 ? errStep : "NONE"),
  ];

  let unguarded = 3n;
  for (let k = 1; k <= pNum; k++) {
    unguarded = modMp(unguarded * unguarded, pNum, Mp);
    if (k === errStep) unguarded ^= 1n;
  }

  let x = 3n;
  let u = 1n;
  let dSaved = 3n;
  let uSaved = 1n;
  let caughtAt: number | null = null;
  let glitchInjected = false;

  for (let k = 1; k <= pNum; k++) {
    x = modMp(x * x, pNum, Mp);
    if (k === errStep && !glitchInjected) {
      x ^= 1n;
      glitchInjected = true;
      logs.push("Step k=" + k + ": 1-bit FFT/hardware glitch injected into x!");
    }
    if (k % B === 0) {
      let uPow = u;
      for (let j = 0; j < B; j++) uPow = modMp(uPow * uPow, pNum, Mp);
      const uNext = modMp(uPow * dSaved, pNum, Mp);
      let verify = dSaved;
      for (let j = 0; j < B; j++) verify = modMp(verify * verify, pNum, Mp);
      if (verify !== x) {
        caughtAt = k;
        logs.push(
          "Step k=" +
            k +
            " (block boundary): GERBICZ CHECK FAILED! Rolling back to checkpoint k=" +
            (k - B) +
            " and replaying block cleanly...",
        );
        x = dSaved;
        u = uSaved;
        for (let r = k - B + 1; r <= k; r++) {
          x = modMp(x * x, pNum, Mp);
        }
        u = uNext;
        dSaved = x;
        uSaved = u;
        logs.push("Block [" + (k - B + 1) + ".." + k + "] replayed & verified clean.");
      } else {
        u = uNext;
        dSaved = x;
        uSaved = u;
        logs.push("Step k=" + k + ": Gerbicz block check OK.");
      }
    }
  }
  const passedClean = x === 9n;
  const unguardedPassed = unguarded === 9n;
  const ms = +(performance.now() - t0).toFixed(2);
  return {
    p: pNum,
    errStep,
    caughtAt,
    passedClean,
    unguardedPassed,
    finalProtected: x.toString(),
    finalUnguarded: unguarded.toString(),
    ms,
    logs,
  };
}

function requireNumber(payload: Record<string, number>, key: string): number {
  const value = payload[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Missing numeric payload field: " + key);
  }
  return value;
}

interface WorkerScope {
  onmessage: ((this: WorkerScope, ev: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
}

const workerSelf = self as unknown as WorkerScope;

workerSelf.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { id, type, payload } = e.data;
  try {
    let result: TfResult | Pm1Result | LlResult | PrpResult | GerbiczResult | IsPrimeResult;
    if (type === "tf") result = runTrialFactoring(requireNumber(payload, "p"), requireNumber(payload, "bitLimit"));
    else if (type === "pm1") {
      result = runPollardPM1(requireNumber(payload, "p"), requireNumber(payload, "B1"), requireNumber(payload, "B2"));
    } else if (type === "ll") result = runLLSequence(requireNumber(payload, "p"));
    else if (type === "prp") result = runPRP(requireNumber(payload, "p"));
    else if (type === "gerbicz") result = runGerbiczSim(requireNumber(payload, "p"), requireNumber(payload, "errStep"));
    else if (type === "isPrime") {
      const p = requireNumber(payload, "p");
      result = { p, isPrime: isPrimeSmall(BigInt(p)) };
    } else throw new Error("Unknown worker task: " + String(type));
    const response: WorkerResponse = { id, ok: true, result };
    workerSelf.postMessage(response);
  } catch (err) {
    const response: WorkerResponse = { id, ok: false, error: String(err) };
    workerSelf.postMessage(response);
  }
};
