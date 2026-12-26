# Mersenne Candidate Factors

Material from the "Mersenne primes" assistant's work with Goh Han in the Grok Bot app, 22–25 December 2026.

The live TypeScript dashboard is published at:

**https://nahiphog.github.io/MersenneCandidateFactors/**

## TypeScript website

The repository root is a Vite + TypeScript app (`strict: true`) that ports the standalone MERSENNE WATCH dashboard: all 9 sections, light and dark themes, responsive layout, section collapse buttons, Algorithm Lab, Candidate Inspector, Cost Calculator, History Timeline, Glossary, Quiz, and Section 9.

### Local development

```bash
npm ci
npm run dev
```

Then open the URL Vite prints (the app is served under `/MersenneCandidateFactors/` to match GitHub Pages).

### Production build

```bash
npx tsc --noEmit
npm run build
npm run preview
```

`npm run build` writes the static site to `dist/`. GitHub Pages deploys that folder through `.github/workflows/deploy.yml` on pushes to `main` and on `workflow_dispatch`.

### Strictly composite only

Two tables list Mersenne candidates. Each has a **Strictly composite only** checkbox and a visible row count:

- **Section 2 (Candidate Pipeline):** when enabled, only rows whose `M_p` is proven strictly composite are shown. Proven primes, probable primes, and undecided `"no factor found"` rows are hidden.
- **Section 9 (Smallest Divisors of 2^p − 1):** when enabled, the 12 prime rows are hidden and the 20 strictly composite rows remain (`20 of 32 shown`). Unchecking restores `32 of 32 shown`.

Status labels stay exact: `"no factor found"`, `"probable prime"`, and `"proven prime"`. Lucas–Lehmer is treated as exact; PRP is probabilistic. GIMPS searches Mersenne numbers, not all primes.

## Contents

- `index.html`, `src/`, `package.json`, `tsconfig.json`, `vite.config.ts`: the TypeScript MERSENNE WATCH website.
- `.github/workflows/deploy.yml`: GitHub Pages deployment of the Vite `dist/` build.
- `page/mersenne-watch-current.html`: the standalone MERSENNE WATCH dashboard with section 9, matching the current in-app page. Open it in a browser; it works offline.
- `page/mersenne-watch.html`: the earlier standalone dashboard, from before section 9 was added.
- `page/mersenne-watch.canvas.tsx`: the source of the current MERSENNE WATCH page shown inside the Grok Bot app, including section 9, "Smallest Divisors of 2^p - 1 for the First Primes p". It uses the app's `grok/canvas` components, so it does not run as a standalone web page.
- `page/README.md` and `page/screenshot-*.png`: the notes and screenshots for the standalone dashboard.
- `discussion.md`: the conversation, from the dashboard brief through the questions about smallest divisors, the special number field sieve, AI and factoring, stating a candidate by one of its divisors, and the RTX 4090 timing estimate.
- `data/smallest-divisors-first-32.txt`: the computed smallest divisors for the first 32 primes p (2 to 131).
- `data/smallest-divisors-first-100.txt`: the smallest divisors for the first 100 primes p, checked against the Cunningham tables and OEIS.
- `data/oeis-A016047-bfile.txt`: the OEIS A016047 b-file used as a cross-check.
- `data/m1619-assessment-notes.md`: notes on how hard it is to find a divisor of 2^1619 - 1.
- `code/tfbench3.c`: the trial-factoring benchmark.
- `code/ecm1.c`: the ECM stage 1 program used for the CPU timing.
