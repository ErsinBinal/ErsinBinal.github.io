// Dört Saniye: oyun mantığı (çizimden bağımsız, sabit 1/60 adım)
const AX=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const FC=[['F',4,2],['R',0,2],['B',5,2],['L',1,2],['T',2,5],['D',3,4]];
const v3={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),
 rot:(p,ax,t)=>{const a=(ax+1)%3,b=(ax+2)%3,o=p.slice(),c=Math.cos(t),s=Math.sin(t);o[a]=p[a]*c-p[b]*s;o[b]=p[a]*s+p[b]*c;return o}};
const axOf=v=>{let m=0;for(let i=1;i<6;i++)if(v3.dot(AX[i],v)>v3.dot(AX[m],v))m=i;return m};
const FR=FC.map(([a,n,u])=>({n,u,r:axOf(v3.cross(AX[u],AX[n]))}));const FACE_OF=[];FR.forEach((f,i)=>FACE_OF[f.n]=i);
class Geo{
  constructor(N){this.N=N;this.H=N/2;this.cells=[];
    FR.forEach((f,k)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)this.cells.push({f:k,x,y,n:f.n,p:v3.add(v3.add(v3.mul(AX[f.n],this.H),AX[f.r],x+.5-this.H),AX[f.u],this.H-y-.5)})});
    this.nb=this.cells.map(c=>[0,1,2,3,4,5].filter(d=>(d>>1)!==(c.n>>1)).map(d=>this.at(...Object.values(this.move(c.p,c.n,AX[d]))))) }
  at(p,n){const f=FACE_OF[n],F=FR[f],N=this.N,q=z=>Math.max(0,Math.min(N-1,Math.floor(z)));return f*N*N+q(this.H-v3.dot(p,AX[F.u]))*N+q(v3.dot(p,AX[F.r])+this.H)}
  // yüzeyde ilerleme; vs içindeki vektörler yeni yüze taşınır
  move(p,n,d,vs){let q=v3.add(p,d);for(let k=0;k<3;k++){if((n>>1)===k)continue;const o=Math.abs(q[k])-this.H;if(o>1e-9){const e=q[k]>0?k*2:k*2+1,a=AX[e],b=AX[n];q=q.slice();q[k]=Math.sign(q[k])*this.H;q[n>>1]=Math.sign(b[n>>1])*(this.H-o);
      if(vs)vs.forEach((v,i)=>{const c=v3.dot(v,a);vs[i]=v3.add(v3.add(v,a,-c),b,-c)});n=e;break}}return {p:q,n}}
}
const GEO={};const geo=N=>GEO[N]||(GEO[N]=new Geo(N));
const DT=1/60,LAG=240,R=.33;
class Sim{
  constructor(L){this.L=L;this.ev=[];this.t=0;this.hp=3;this.phase=0;this.enter(L.f,L.N||9);}
  enter(f,N){const G=this.G=geo(N);this.t0=this.t;this.tile=Array(G.cells.length).fill('.');this.tint=G.cells.map(c=>c.f);
    this.en=[];this.las=[];this.bul=[];this.min=[];this.hol=[];this.tar={};this.crum={};this.boss=null;this.hist=[];this.tw=null;this.cool=0;this.sp=0;this.inv=0;this.zOpen=this.zOpen&&false;this.pend=[];
    for(const k in f){const i=FC.findIndex(a=>a[0]===k);f[k].forEach((row,y)=>[...row].forEach((c,x)=>{const id=i*N*N+y*N+x,C=G.cells[id];let t=c;
      if(c==='P'){this.p={p:C.p,n:C.n,f:AX[FR[i].u],u:AX[FR[i].u],v:[0,0,0]};t='.'}
      if(c==='g'||c==='G'){this.en.push({p:C.p,n:C.n,f:AX[FR[i].u],a:c==='G',hp:c==='G'?1:2,st:0,k:this.en.length});t='.'}
      if(c==='M'){this.boss={p:C.p,n:C.n,f:AX[FR[i].u],hp:6,t:0,hit:0};t='.'}
      if(c==='L')this.las.push({c:id,a:0});
      if(c==='T'||c==='Y')this.tar[id]=0;
      this.tile[id]=t}))}
    this.safe={p:this.p.p,n:this.p.n,f:this.p.f,u:this.p.u};this.e=null;this.total=this.tile.filter(c=>c==='o').length;this.got=0;this.fT=0;this.field=null;this.pads={};this.guc()}
  // akım: kaynaktan (K) kablolara (w) ve lambalara (H) komşuluk yoluyla yayılır
  guc(){const w=i=>'wKH'.includes(this.tile[i]),q=[];this.tile.forEach((c,i)=>{if(c==='K')q.push(i)});this.pow=new Set(q);this.lamba=this.tile.filter(c=>c==='H').length;if(!q.length)return;
    for(let k=0;k<q.length;k++)for(const m of this.G.nb[q[k]])if(w(m)&&!this.pow.has(m)){this.pow.add(m);q.push(m)}
    const y=this.tile.filter((c,i)=>c==='H'&&this.pow.has(i)).length;if(this.yanan!==undefined&&y!==this.yanan)this.emit('lamp',{y,n:this.lamba,art:y>this.yanan});this.yanan=y;if(y===this.lamba&&!this.zOpen){this.zOpen=true;this.emit('ready',{})}}
  acik(){return this.got===this.total&&(!this.lamba||this.zOpen)}
  emit(k,o){this.ev.push({k,...o})}
  solid(i){const t=this.tile[i];if(t==='#'||t==='%'||t==='T'||t==='Y'||t==='L'||t==='W')return true;if(t==='A')return !this.doorA;if(t==='Z')return !this.zOpen;return false}
  hole(i){return this.tile[i]==='_'||(this.crum[i]!==undefined&&this.crum[i]<0)}
  free(p,n,r){const G=this.G,f=FR[FACE_OF[n]],a=AX[f.r],b=AX[f.u];for(let k=0;k<8;k++){const t=k*Math.PI/4,m=G.move(p,n,v3.add(v3.mul(a,Math.cos(t)*r),b,Math.sin(t)*r));if(this.solid(G.at(m.p,m.n)))return false}return true}
  walk(o,d,vs){const G=this.G;const m0=[...vs];const m=G.move(o.p,o.n,d,vs);if(this.free(m.p,m.n,R)){o.p=m.p;o.n=m.n;return 1}
    vs.splice(0,vs.length,...m0);const f=FR[FACE_OF[o.n]];for(const ax of [f.r,f.u]){const w=v3.mul(AX[ax],v3.dot(d,AX[ax]));if(v3.len(w)<1e-5)continue;const q=G.move(o.p,o.n,w,vs);if(this.free(q.p,q.n,R)){o.p=q.p;o.n=q.n;return .7}vs.splice(0,vs.length,...m0)}return 0}
  occ(ch){const h=o=>o&&this.tile[this.G.at(o.p,o.n)]===ch;return h(this.p)||h(this.e)||this.en.some(h)}
  hurt(why){if(this.inv>0||this.over)return;this.hp--;this.inv=1.4;this.emit('hurt',{p:this.p.p,why});if(this.hp<=0){this.over='dead';this.emit('dead')}}
  fall(){this.emit('fall',{p:this.p.p,n:this.p.n,c:JSON.stringify(this.G.cells[this.G.at(this.p.p,this.p.n)])});this.inv=0;this.hurt('fall');Object.assign(this.p,{...this.safe,v:[0,0,0]});this.inv=1.6;this.hist=[];this.e=null}
  shoot(o,who){let f=o.f;if(who==='p'){ // nişan yardımı
      let best=.8,bf=null;const c=[...this.en.map(e=>e.p),...(this.boss?[this.boss.p]:[]),...Object.keys(this.tar).filter(i=>!(this.tile[i]==='Y'&&this.tar[i])).map(i=>this.G.cells[i].p)];
      for(const q of c){const d=v3.add(q,o.p,-1),n=AX[o.n];if(v3.len(d)>6)continue;const w=v3.nor(v3.add(d,n,-v3.dot(d,n)));const k=v3.dot(w,f);if(Math.abs(v3.dot(d,n))<.6&&k>best){best=k;bf=w}}if(bf)f=bf}
    this.bul.push({p:o.p,n:o.n,d:f,t:1.25,who});this.emit('fire',{p:o.p,n:o.n,who})}
  special(o,who){const k=this.L.sp;
    if(k==='mine'){this.min.push({p:o.p,n:o.n,t:0});if(this.min.length>8)this.min.shift();this.emit('mine',{p:o.p,n:o.n,who})}
    if(k==='holo'){this.hol=[{p:o.p,n:o.n,f:o.f,t:4.5}];this.emit('holo',{p:o.p,n:o.n,who})}
    if(k==='blink'&&who==='p'){if(!this.e)return false;this.emit('blink',{p:o.p,n:o.n,q:this.e.p,qn:this.e.n});Object.assign(this.p,{p:this.e.p,n:this.e.n,f:this.e.f,v:[0,0,0]});this.p.u=this.e.u;this.hist=[];this.e=null;this.inv=Math.max(this.inv,.5)}
    return true}
  twist(def){this.tw={...def,k:0};this.emit('twist',{})}
  layer(p,n,ax){const c=p[ax]-AX[n][ax]*.01,h=this.G.N/6;return c<-h?-1:c>h?1:0}
  twistEnd(){const {ax,l,s}=this.tw,G=this.G,q=s*Math.PI/2;const ins=o=>this.layer(o.p,o.n,ax)===l;
    const rn=n=>axOf(v3.rot(AX[n],ax,q));const T=[...this.tile],C=[...this.tint];const rt={};
    G.cells.forEach((c,i)=>{if(!ins(c))return;const j=G.at(v3.rot(c.p,ax,q),rn(c.n));this.tile[j]=T[i];this.tint[j]=C[i];rt[i]=j});
    const ob=o=>{if(!o||!ins(o))return;const n=rn(o.n);o.p=v3.rot(o.p,ax,q);o.n=n;for(const k of ['f','u','v','d'])if(o[k])o[k]=v3.rot(o[k],ax,q)};
    [this.p,this.e,this.safe,...this.en,...this.bul,...this.min,...this.hol,...this.hist].forEach(ob);
    const mp=o=>{const r={};for(const i in o)r[rt[i]===undefined?i:rt[i]]=o[i];return r};this.tar=mp(this.tar);this.crum=mp(this.crum);this.las.forEach(l=>{if(rt[l.c]!==undefined)l.c=rt[l.c]});this.tw=null;this.field=null;this.guc();this.emit('twistend',{})}
  flow(){const G=this.G,t=this.hol[0]||this.p,D=new Int16Array(G.cells.length).fill(-1),s=G.at(t.p,t.n),q=[s];D[s]=0;for(let i=0;i<q.length;i++)for(const m of G.nb[q[i]])if(D[m]<0&&!this.solid(m)&&!this.hole(m)&&this.tile[m]!=='L'){D[m]=D[q[i]]+1;q.push(m)}this.field=D}
  chase(o,sp,stop){const G=this.G,t=this.hol[0]||this.p;if(!this.field)return;const c=G.at(o.p,o.n);let d;
    if(o.n===t.n&&v3.dist(o.p,t.p)<1.6)d=v3.add(t.p,o.p,-1);
    else{let b=-1;for(const m of G.nb[c])if(this.field[m]>=0&&(b<0||this.field[m]<this.field[b]))b=m;if(b<0||this.field[c]<0)return;const C=G.cells[b];d=v3.add(C.p,o.p,-1);if(C.n!==o.n)d=v3.add(v3.mul(AX[C.n],1),v3.add(d,AX[C.n],-v3.dot(d,AX[C.n])),.6)}
    d=v3.nor(v3.add(d,AX[o.n],-v3.dot(d,AX[o.n])));const k=Math.min(1,DT*(o.turn||8));o.f=v3.nor(v3.add(v3.mul(o.f,1-k),d,k+1e-4));
    if(stop&&v3.dist(o.p,t.p)<stop)return;const vs=[o.f];const m=G.move(o.p,o.n,v3.mul(o.turn?o.f:d,sp*DT),vs);if(!this.solid(G.at(m.p,m.n))){o.p=m.p;o.n=m.n;o.f=vs[0]}}
  killE(e){e.dead=1;this.emit('kill',{p:e.p,n:e.n,a:e.a})}
  step(inp){
    if(this.over)return;this.t+=DT;
    if(this.tw){this.tw.k+=DT/.8;if(this.tw.k>=1)this.twistEnd();return}
    const G=this.G,P=this.p;this.inv-=DT;this.cool-=DT;this.sp-=DT;this.fT+=DT;
    this.doorA=this.occ('a');if(this.doorA!==this.dA){if(this.dA!==undefined)this.emit(this.doorA?'open':'shut',{});this.dA=this.doorA}
    // hareket: girdi kamera çerçevesinde
    let ix=inp.x||0,iy=inp.y||0;const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
    const r=v3.cross(P.u,AX[P.n]),want=v3.add(v3.mul(r,ix*4.7),P.u,iy*4.7);P.v=v3.add(P.v,v3.add(want,P.v,-1),il>.05?.2:.16);
    if(il>.15)P.f=v3.nor(v3.add(v3.mul(P.f,.72),v3.nor(want),.281));
    const vs=[P.v,P.f,P.u];const ok=this.walk(P,v3.mul(P.v,DT),vs);[P.v,P.f,P.u]=vs;if(!ok)P.v=v3.mul(P.v,.5);P.u=AX[axOf(P.u)];
    const c=G.at(P.p,P.n),t=this.tile[c];
    let fire=0,sp=0;if(inp.fire&&this.L.fire&&this.cool<=0){this.cool=.32;fire=1;this.shoot(P,'p')}
    const pc={p:P.p,n:P.n,f:P.f,u:P.u};
    if(inp.sp&&this.L.sp&&this.sp<=0&&this.special(P,'p')){this.sp={mine:1.6,holo:6,blink:.6}[this.L.sp];sp=1}
    if(!(sp&&this.L.sp==='blink'))this.hist.push({...pc,fire,sp});
    // yankı
    if(this.hist.length>LAG){const h=this.hist.shift();this.e={p:h.p,n:h.n,f:h.f,u:h.u};if(h.fire)this.shoot(this.e,'e');if(h.sp)this.special(this.e,'e')}
    // zemin
    if(this.hole(c)){this.fall();return}
    if((t==='.'||t==='P')&&!(this.L.tw||[]).some(w=>this.layer(P.p,P.n,w.ax)===w.l)){this.safe={p:P.p,n:P.n,f:P.f,u:P.u}}
    if(t==='c'&&this.crum[c]===undefined){this.crum[c]=.75;this.emit('crack',{p:G.cells[c].p})}
    for(const i in this.crum){const o=this.crum[i];this.crum[i]-=DT;if(o>=0&&this.crum[i]<0)this.emit('drop',{c:+i});if(this.crum[i]<-7)delete this.crum[i]}
    if(t==='o'){this.tile[c]='.';this.got++;this.emit('core',{p:P.p,n:P.n,left:this.total-this.got});if(this.got===this.total)this.emit('ready',{})}
    if(t==='f'&&this.shock()===2)this.hurt('shock');
    if(t==='X'&&this.acik()&&!this.en.some(e=>this.L.clear)){this.over='won';this.emit('won',{})}
    // bükme düğmeleri
    for(const [k,o] of [['p',P],['e',this.e]]){if(!o)continue;const ch=this.tile[G.at(o.p,o.n)],on='RSU'.includes(ch)?ch:'';if(on&&this.pads[k]!==on){this.pads[k]=on;this.twist(this.L.tw['RSU'.indexOf(on)]);this.emit('pad',{p:o.p,who:k});return}this.pads[k]=on}
    // hedefler
    const tk=Object.keys(this.tar);for(const i of tk)if(this.tile[i]==='T'&&this.tar[i]>0&&!this.zOpen)this.tar[i]-=DT;
    const tt=tk.filter(i=>this.tile[i]==='T');if(tt.length&&!this.zOpen&&tt.every(i=>this.tar[i]>0)){this.zOpen=true;this.emit('open',{big:1})}
    // mermiler
    for(const b of this.bul){b.t-=DT;const w=[b.d];const m=G.move(b.p,b.n,v3.mul(b.d,11*DT*(b.who==='m'?.36:1)),w);b.p=m.p;b.n=m.n;b.d=w[0];const i=G.at(b.p,b.n);
      if(b.who==='m'){if(v3.dist(b.p,P.p)<.5){b.t=0;this.hurt('orb')}if(this.solid(i))b.t=0;continue}
      if(this.solid(i)){b.t=0;const q=this.tile[i];this.emit('hit',{p:b.p,n:b.n});if(q==='%'){this.tile[i]='.';this.field=null;this.emit('break',{p:G.cells[i].p,n:b.n})}
        if(q==='T'){this.tar[i]=1.6;this.emit('ping',{p:G.cells[i].p,n:b.n})}if(q==='Y'&&!this.tar[i]){this.tar[i]=1;this.emit('break',{p:G.cells[i].p,n:b.n,big:1});if(tk.filter(j=>this.tile[j]==='Y').every(j=>this.tar[j]))this.pend.push({t:1,k:'shell'})}continue}
      for(const e of this.en)if(!e.dead&&v3.dist(b.p,e.p)<.6){b.t=0;if(e.a){this.emit('clang',{p:b.p,n:b.n});e.st=.25}else{e.hp--;e.st=.45;e.hit=.15;{const m=G.move(e.p,e.n,v3.mul(b.d,.55));if(!this.solid(G.at(m.p,m.n))&&!this.hole(G.at(m.p,m.n))){e.p=m.p;e.n=m.n}}this.emit('hit',{p:b.p,n:b.n,e:1});if(e.hp<=0)this.killE(e)}break}
      const M=this.boss;if(b.t>0&&M&&v3.dist(b.p,M.p)<1){b.t=0;if(M.hit>0||v3.dot(b.d,M.f)<.15)this.emit('clang',{p:b.p,n:b.n,boss:1});else{M.hp--;M.hit=1.1;this.emit('bosshit',{p:M.p,n:M.n});if(M.hp<=0){this.emit('kill',{p:M.p,n:M.n,boss:1});this.boss=null;this.en.forEach(e=>this.killE(e));this.pend.push({t:1.6,k:'won'})}}}}
    this.bul=this.bul.filter(b=>b.t>0);
    // tuzaklar
    for(const h of this.hol)h.t-=DT;this.hol=this.hol.filter(h=>h.t>0);
    for(const m of this.min){m.t+=DT;if(this.L.fuse){if(m.t>=this.L.fuse){m.x=1;this.emit('boom',{p:m.p,n:m.n});G.cells.forEach((c,i)=>{if((this.tile[i]==='W'||this.tile[i]==='%')&&v3.dist(c.p,m.p)<1.75){this.tile[i]='.';this.field=null;this.emit('break',{p:c.p,n:c.n,big:1})}})}continue}if(m.t<.4)continue;const e=this.en.find(e=>!e.dead&&v3.dist(e.p,m.p)<.75);if(e){m.x=1;this.emit('boom',{p:m.p,n:m.n});for(const q of this.en)if(!q.dead&&v3.dist(q.p,m.p)<1.7)this.killE(q)}}
    this.min=this.min.filter(m=>!m.x);
    // düşmanlar
    if(!this.field||(this.fT>.2)){this.fT=0;this.flow()}
    for(const e of this.en){if(e.dead)continue;e.hit=(e.hit||0)-DT;if((e.st-=DT)>0)continue;const near=this.field[G.at(e.p,e.n)];if(near<0||(near>(this.L.see||6)&&!e.w))continue;if(!e.w){e.w=1;this.emit('see',{p:e.p,n:e.n})}
      this.chase(e,e.a?1.7:2.3,0);
      for(const q of this.en)if(q!==e&&!q.dead&&q.n===e.n){const d=v3.add(e.p,q.p,-1),l=v3.len(d);if(l<.8&&l>.01){const m=G.move(e.p,e.n,v3.mul(d,.02/l));if(!this.solid(G.at(m.p,m.n))){e.p=m.p;e.n=m.n}}}
      if(v3.dist(e.p,P.p)<.62){this.hurt('hunter');e.st=.9}}
    this.en=this.en.filter(e=>!e.dead);
    if(this.L.clear&&!this.en.length&&!this.done){this.done=1;this.pend.push({t:1,k:'won'})}
    const M=this.boss;if(M){M.turn=M.hit>0?7:2.1;M.t+=DT;M.hit-=DT;this.chase(M,1.25,1.7);if(v3.dist(M.p,P.p)<1.05)this.hurt('boss');if(M.t>2.6){M.t=0;const s=v3.cross(AX[M.n],M.f);for(const a of [-.45,0,.45])this.bul.push({p:M.p,n:M.n,d:v3.nor(v3.add(v3.mul(M.f,Math.cos(a)),s,Math.sin(a))),t:2,who:'m'});this.emit('orb',{p:M.p,n:M.n})}}
    for(const l of this.las){l.a+=DT*1.15;const C=G.cells[l.c];if(P.n!==C.n)continue;const d=v3.add(P.p,C.p,-1),F=FR[C.f],x=v3.dot(d,AX[F.r]),y=v3.dot(d,AX[F.u]);for(const s of [1,-1]){const cx=Math.cos(l.a)*s,cy=Math.sin(l.a)*s,al=x*cx+y*cy;if(al>0&&al<3.4&&Math.abs(x*cy-y*cx)<.24)this.hurt('laser')}}
    for(const q of this.pend){q.t-=DT;if(q.t<=0){q.x=1;if(q.k==='won'){this.over='won';this.emit('won',{})}else{this.emit('shell',{});this.phase=1;this.enter(this.L.g,7);this.inv=1.5;return}}}this.pend=this.pend.filter(q=>!q.x)}
  shock(){const k=(this.t%2.8);return k<1.4?0:k<1.9?1:2}
}
if(typeof module!=='undefined')module.exports={Sim,Geo,geo,AX,FC,FR,FACE_OF,v3,axOf,DT,LAG};
