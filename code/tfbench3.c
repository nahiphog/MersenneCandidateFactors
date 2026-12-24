// Benchmark: count/test candidate factors q = 2*k*p+1 of 2^p-1 in bit range [b, b+1)
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <math.h>
#include <time.h>
#include <gmp.h>

static double now(){ struct timespec t; clock_gettime(CLOCK_MONOTONIC,&t); return t.tv_sec + 1e-9*t.tv_nsec; }

int main(int argc, char**argv){
    unsigned long p = strtoul(argv[1],0,10);
    int b = atoi(argv[2]);
    double maxt = atof(argv[3]);
    int sieve_limit = 100000;
    // simple primes for sieving
    char *comp = calloc(sieve_limit+1,1);
    for (int i=2;(long)i*i<=sieve_limit;i++) if(!comp[i]) for(int j=i*i;j<=sieve_limit;j+=i) comp[j]=1;
    mpz_t q, r, base; mpz_inits(q, r, base, NULL);
    mpz_set_ui(base, 2);
    // k start: smallest k with 2kp+1 >= 2^b
    mpz_t hi; mpz_init(hi); mpz_ui_pow_ui(hi, 2, b+1);
    mpz_t lo; mpz_init(lo); mpz_ui_pow_ui(lo, 2, b);
    mpz_sub_ui(lo, lo, 1);
    mpz_t kk; mpz_init(kk); mpz_tdiv_q_ui(kk, lo, 2*p);
    unsigned long k = mpz_get_ui(kk) + 1; if (argc>4) k = strtoul(argv[4],0,10);
    double t0 = now();
    unsigned long long tested = 0, cand = 0, found = 0;
    const unsigned long SEG = 1UL<<20; // candidates per segment
    unsigned char *flag = malloc(SEG);
    unsigned long *pr = malloc(sizeof(unsigned long)*(sieve_limit));
    int np = 0;
    for (int s=3;s<=sieve_limit;s+=2) if(!comp[s]) pr[np++]=s;
    unsigned long kstart = k;
    while (1) {
        // segment covers k in [kstart, kstart+SEG)
        for (unsigned long i=0;i<SEG;i++) flag[i]=0;
        for (int j=0;j<np;j++) {
            unsigned long s_ = pr[j];
            // q = 2kp+1 ≡ 0 mod s -> k ≡ -(2p)^{-1} mod s
            unsigned long a = (2*p) % s_;
            // inverse of a mod s_
            long t_=0, newt=1, r_=(long)s_, newr=(long)a;
            while (newr) { long qq = r_/newr; long tmp=t_-qq*newt; t_=newt; newt=tmp; tmp=r_-qq*newr; r_=newr; newr=tmp; }
            if (r_ != 1) continue; // s divides 2p: then q ≡ 1 mod s never 0
            long inv = t_ < 0 ? t_ + (long)s_ : t_;
            unsigned long k0 = (s_ - (unsigned long)inv) % s_; // k ≡ -inv
            // first k >= kstart congruent to k0 mod s
            unsigned long first = kstart + ((k0 + s_ - (kstart % s_)) % s_);
            for (unsigned long kk2 = first; kk2 < kstart + SEG; kk2 += s_) {
                // exclude q == s
                flag[kk2 - kstart] = 1;
            }
        }
        int done = 0;
        for (unsigned long i=0;i<SEG;i++) {
            unsigned long kk2 = kstart + i;
            mpz_set_ui(q, 2*p); mpz_mul_ui(q, q, kk2); mpz_add_ui(q, q, 1);
            if (mpz_cmp(q, hi) >= 0) { done = 1; break; }
            cand++;
            unsigned long qm8 = mpz_fdiv_ui(q, 8);
            if (!(qm8==1 || qm8==7)) continue;
            if (flag[i]) continue;
            tested++;
            mpz_powm_ui(r, base, p, q);
            if (mpz_cmp_ui(r, 1)==0) { found++; gmp_printf("factor %Zd\n", q); }
        }
        if (done || now()-t0 > maxt) break;
        kstart += SEG;
    }
    double dt = now()-t0;
    printf("p=%lu bits=%d cands=%llu tested=%llu found=%llu time=%.2fs cand/s=%.3g\n", p, b, cand, tested, found, dt, cand/dt);
    return 0;
}
