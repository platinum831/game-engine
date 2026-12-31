// Build with Zig 0.13 or Clang. Coordinates, old coordinates and inverse mass
// occupy seven doubles per node. Beam records are documented in runtime19.mjs.
#ifdef _WIN32
extern "C" { int _fltused=0; }
#define EXPORT extern "C" __declspec(dllexport)
#else
#define EXPORT extern "C" __attribute__((visibility("default")))
#endif
static double nodes[350*7], beams[3200*10];
EXPORT double* positions(){return nodes;}
EXPORT double* links(){return beams;}
// Predict unconstrained node positions from xyz, velocity and inverse mass.
EXPORT int predict(int count,double h){
 if(count<0||count>350||!(h>0))return -1;
 for(int i=0;i<count;i++){
  double *p=nodes+7*i;
  for(int j=0;j<3;j++)p[j]+=h*p[3+j];
 }
 return count;
}
EXPORT int solve(int count,int num,double h){
 if(count<0||count>350||num<0||num>3200||!(h>0))return -1;
 int steps=0;
 for(int pass=0;pass<4;pass++)for(int j=0;j<num;j++){
  auto e=beams+10*j;
  if(e[0]<0)continue;
  if(!(e[0]<count&&e[1]>=0&&e[1]<count))return -1;
  auto a=nodes+7*int(e[0]),b=nodes+7*int(e[1]);
  double d[3],l=0;
  for(int k=0;k<3;k++){d[k]=b[k]-a[k];l+=d[k]*d[k];}
  l=__builtin_sqrt(l);
  if(l<1e-6)continue;
  double dis=0;
  for(int k=0;k<3;k++){
   d[k]/=l;
   dis+=d[k]*(b[k]-b[k+3]-a[k]+a[k+3]);
  }
  double target=e[2],rate=e[3];
  if(e[6]&&(l<e[5]*.62||l>e[5]*1.29)){
   target=e[5]*(l<e[5]?.62:1.29)*.75+target*.25;
   rate*=4;
  }
  double alpha=1/(rate*h*h),gamma=e[4]*(e[6]&&l>e[7]?1.32:1)/(rate*h);
  double change=-(l-target+alpha*e[8]+gamma*dis)/((a[6]+b[6])*(1+gamma)+alpha);
  if(e[9]>0){
   double sum=e[8]+change;
   change=(sum>e[9]?e[9]:sum< -e[9]?-e[9]:sum)-e[8];
  }
  e[8]+=change;
  for(int k=0;k<3;k++){a[k]+=d[k]*(-change*a[6]);b[k]+=d[k]*(change*b[6]);}
  steps++;
 }
 return steps;
}
