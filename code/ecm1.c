// ECM stage 1 (Montgomery curves, Suyama parametrization) for N = 2^p - 1, plus optional stage-2-free factor check.
// usage: ecm1 p sigma B1 [curves]
#include <stdio.h>
#include <stdlib.h>
#include <gmp.h>
#include <time.h>
static double now(){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec+1e-9*t.tv_nsec;}
mpz_t N;
static void add(mpz_t Xo, mpz_t Zo, mpz_t XP, mpz_t ZP, mpz_t XQ, mpz_t ZQ, mpz_t Xd, mpz_t Zd, mpz_t t1, mpz_t t2, mpz_t t3, mpz_t t4){
  mpz_sub(t1,XP,ZP); mpz_add(t2,XQ,ZQ); mpz_mul(t1,t1,t2);
  mpz_add(t3,XP,ZP); mpz_sub(t4,XQ,ZQ); mpz_mul(t3,t3,t4);
  mpz_add(t2,t1,t3); mpz_sub(t4,t1,t3);
  mpz_mul(t2,t2,t2); mpz_mul(Xo,Zd,t2);
  mpz_mul(t4,t4,t4); mpz_mul(Zo,Xd,t4);
  mpz_mod(Xo,Xo,N); mpz_mod(Zo,Zo,N);
}
static void dbl(mpz_t Xo, mpz_t Zo, mpz_t X, mpz_t Z, mpz_t a24, mpz_t t1, mpz_t t2, mpz_t t3){
  mpz_add(t1,X,Z); mpz_mul(t1,t1,t1);
  mpz_sub(t2,X,Z); mpz_mul(t2,t2,t2);
  mpz_sub(t3,t1,t2);
  mpz_mul(Xo,t1,t2);
  mpz_mul(t1,a24,t3); mpz_add(t1,t1,t2); mpz_mul(Zo,t3,t1);
  mpz_mod(Xo,Xo,N); mpz_mod(Zo,Zo,N);
}
// ladder: R = k*P
static void mul(mpz_t Xr, mpz_t Zr, mpz_t X, mpz_t Z, mpz_t k, mpz_t a24){
  mpz_t X0,Z0,X1,Z1,t1,t2,t3,t4; mpz_inits(X0,Z0,X1,Z1,t1,t2,t3,t4,NULL);
  mpz_set(X0,X); mpz_set(Z0,Z);
  dbl(X1,Z1,X,Z,a24,t1,t2,t3);
  long bits = mpz_sizeinbase(k,2);
  for(long i=bits-2;i>=0;i--){
    if(mpz_tstbit(k,i)){ add(X0,Z0,X0,Z0,X1,Z1,X,Z,t1,t2,t3,t4); dbl(X1,Z1,X1,Z1,a24,t1,t2,t3); }
    else { add(X1,Z1,X0,Z0,X1,Z1,X,Z,t1,t2,t3,t4); dbl(X0,Z0,X0,Z0,a24,t1,t2,t3); }
  }
  mpz_set(Xr,X0); mpz_set(Zr,Z0);
  mpz_clears(X0,Z0,X1,Z1,t1,t2,t3,t4,NULL);
}
int main(int argc,char**argv){
  unsigned long p=strtoul(argv[1],0,10);
  unsigned long sigma=strtoul(argv[2],0,10);
  unsigned long B1=strtoul(argv[3],0,10);
  int curves = argc>4?atoi(argv[4]):1;
  mpz_init(N); mpz_ui_pow_ui(N,2,p); mpz_sub_ui(N,N,1);
  for(int c=0;c<curves;c++,sigma++){
    double t0=now();
    mpz_t u,v,X,Z,a24,t,t2,g; mpz_inits(u,v,X,Z,a24,t,t2,g,NULL);
    // Suyama: u = sigma^2 - 5, v = 4 sigma
    mpz_ui_pow_ui(u,sigma,2); mpz_sub_ui(u,u,5); mpz_set_ui(v,4); mpz_mul_ui(v,v,sigma);
    // X = u^3, Z = v^3
    mpz_pow_ui(X,u,3); mpz_pow_ui(Z,v,3);
    // a24 = (v-u)^3 (3u+v) / (4 u^3 v)
    mpz_sub(t,v,u); mpz_pow_ui(t,t,3);
    mpz_mul_ui(t2,u,3); mpz_add(t2,t2,v); mpz_mul(t,t,t2);
    mpz_mul_ui(a24,X,4); mpz_mul(a24,a24,v);
    mpz_invert(a24,a24,N); mpz_mul(a24,a24,t); mpz_mod(a24,a24,N);
    mpz_mod(X,X,N); mpz_mod(Z,Z,N);
    // primes up to B1
    char *comp=calloc(B1+1,1);
    for(unsigned long i=2;i*i<=B1;i++) if(!comp[i]) for(unsigned long j=i*i;j<=B1;j+=i) comp[j]=1;
    for(unsigned long q=2;q<=B1;q++){
      if(comp[q]) continue;
      unsigned long long qq=q; while(qq*q<=B1) qq*=q;
      mpz_set_ui(t,qq);
      mpz_t Xn,Zn; mpz_inits(Xn,Zn,NULL);
      mul(Xn,Zn,X,Z,t,a24);
      mpz_set(X,Xn); mpz_set(Z,Zn); mpz_clears(Xn,Zn,NULL);
    }
    free(comp);
    mpz_gcd(g,Z,N);
    double dt=now()-t0;
    gmp_printf("p=%lu sigma=%lu B1=%lu time=%.3fs gcd=%Zd\n",p,sigma,B1,dt,g);
    mpz_clears(u,v,X,Z,a24,t,t2,g,NULL);
  }
  return 0;
}
