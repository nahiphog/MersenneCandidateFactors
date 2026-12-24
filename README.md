# Mersenne Candidate Factors

Material from the "Mersenne primes" assistant's work with Goh Han in the Grok Bot app, 22–25 December 2026.

## Contents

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
