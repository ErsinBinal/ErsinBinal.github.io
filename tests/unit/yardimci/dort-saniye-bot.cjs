// Bot: gerçek girdilerle oynar (yön, ateş, yetenek). go hedefi hücre kodu ya da [yüz,x,y].
const {Sim,geo,AX,FC,v3}=require('../../../assets/js/dort-saniye-mantik.js');const {LEVELS}=require('../../../assets/js/dort-saniye-bolumler.js');
function kos(li,plan,log){const s=new Sim(LEVELS[li]);let rec=[];const id=(a)=>{const N=s.G.N;return FC.findIndex(f=>f[0]===a[0])*N*N+a[2]*N+a[1]};
 const st=i=>{s.step(i);rec.push([+(i.x||0).toFixed(2),+(i.y||0).toFixed(2),i.fire?1:0,i.sp?1:0]);if(log)for(const e of s.ev)if(!['fire','hit','crack','drop','see'].includes(e.k))log(s.t.toFixed(1),e.k,e.who||'',e.why||'',e.c||'');s.ev=[]};
 const path=(to,av)=>{const D=new Map([[to,0]]),q=[to],c=s.G.at(s.p.p,s.p.n);for(let i=0;i<q.length;i++){if(q[i]===c)break;for(const m of s.G.nb[q[i]])if(!D.has(m)&&!s.solid(m)&&!s.hole(m)&&(m===c||s.tile[m]!=='f')&&(m===c||!(av&&'RSU'.includes(s.tile[m])))){D.set(m,D.get(q[i])+1);q.push(m)}}if(!D.has(c))return null;let b=c;for(const m of s.G.nb[c])if(D.has(m)&&D.get(m)<D.get(b))b=m;return b};
 const tow=(q,n)=>{let d=v3.add(q,s.p.p,-1);const N=AX[s.p.n];if(n!==s.p.n)d=v3.add(v3.mul(AX[n],1),v3.add(d,AX[n],-v3.dot(d,AX[n])),1.5);d=v3.nor(v3.add(d,N,-v3.dot(d,N)));const r=v3.cross(s.p.u,N);return {x:v3.dot(d,r),y:v3.dot(d,s.p.u)}};
 const A={go(a,lim=20){const to=id(a);const T=s.t+lim;while(!s.over&&s.t<T){const C=s.G.cells[to];if(s.G.at(s.p.p,s.p.n)===to&&v3.dist(s.p.p,C.p)<.22)return;const b=path(to,1);if(b===null){st({});continue}const Q=s.G.cells[b];st(tow(Q.p,Q.n))}if(!s.over)throw Error('gidemedi '+a+' '+s.t.toFixed(1))},
  wait(t){const T=s.t+t;while(s.t<T&&!s.over)st({})},
  face(a){const C=s.G.cells[id(a)];for(let i=0;i<6;i++)st(tow(C.p,C.n))},fire(){st({fire:1})},sp(){st({sp:1})},
  hunt(f){let n=0;while(f(s)&&!s.over&&n++<60*120){const L=[...s.en].filter(e=>!e.a),ar=s.en.filter(e=>e.a);const near=(l)=>l.sort((a,b)=>v3.dist(a.p,s.p.p)-v3.dist(b.p,s.p.p))[0];const all=near([...s.en]);if(!all){st({});continue}
    const d=v3.dist(all.p,s.p.p);let i;if(d<2.6){const back=v3.add(s.p.p,v3.add(s.p.p,all.p,-1));i=tow(back,s.p.n);const k=Math.sin(s.t*.7)*.6;i={x:i.x+i.y*k,y:i.y-i.x*k};if(all.a)i.sp=1;else{i=tow(all.p,all.n);i.fire=1;if(d<1.9&&s.cool>.06){i.x*=-1;i.y*=-1;i.fire=0}}}
    else{const b=path(s.G.at(all.p,all.n));const Q=b===null?null:s.G.cells[b];i=Q?tow(Q.p,Q.n):{};if(!all.a&&d<5&&all.n===s.p.n)i.fire=1}st(i)}},
  boss(){let n=0;while(!s.over&&n++<60*150){const M=s.boss;if(!M){st({});continue}const beh=v3.add(M.p,M.f,-2.4),m=s.G.move(M.p,M.n,v3.mul(M.f,-2.4));const dot=v3.dot(v3.nor(v3.add(M.p,s.p.p,-1)),M.f);const d=v3.dist(M.p,s.p.p);let i;
     if(M.n===s.p.n&&dot>.45&&d<5){i=tow(M.p,M.n);i.fire=1;if(d<1.7){i.x*=-1;i.y*=-1}}else{const b=path(s.G.at(m.p,m.n));i=b===null?{}:tow(s.G.cells[b].p,s.G.cells[b].n);if(d<1.8){i=tow(v3.add(s.p.p,v3.add(s.p.p,M.p,-1)),s.p.n)}if(d<3.4&&s.sp<=0)i.sp=1}st(i)}},
  until(f,l=8){const T=s.t+l;while(!f(s)&&!s.over){if(s.t>T)throw Error('beklenen olmadı '+s.t.toFixed(1));st({})}}};
 plan(A,s);return {over:s.over,t:+s.t.toFixed(1),hp:s.hp,rec,got:s.got}}
const id2=(s,y)=>FC.findIndex(f=>f[0]===y)*81+40;
const PLAN=[
 A=>{A.go('T17'.split('').map((c,i)=>i?+c:c));A.wait(2.2);A.go(['T',4,2]);A.go(['R',4,1]);A.until(s=>{const a=((s.las[0].a%Math.PI)+Math.PI)%Math.PI;return a>1.75&&a<2});A.go(['R',4,3]);A.go(['R',4,0]);A.go(['L',4,1]);A.until(s=>s.shock()===2);A.until(s=>s.shock()===0);A.fgo(['L',4,4]);A.until(s=>s.shock()===2);A.until(s=>s.shock()===0);A.fgo(['L',4,1]);A.go(['B',4,4])},
 (A,s)=>{const av=()=>A.hunt(s=>s.en.some(e=>e.w));A.go(['R',4,1]);A.wait(1);av();A.go(['F',3,1]);A.face(['F',1,1]);A.fire();const t=s.t;A.go(['R',4,1]);A.until(s=>s.t>t+4.2);A.face(['R',6,1]);A.fire();A.until(s=>s.zOpen,2);A.go(['T',4,2]);
   A.go(['L',4,0]);for(const [y,z] of [[1,2],[3,3]]){for(let k=0;k<2;k++){A.face(['L',4,y]);A.fire();A.wait(.4)}A.go(['L',4,z])}A.go(['L',4,4]);A.go(['D',4,0]);A.wait(1);av();A.go(['D',4,4]);A.wait(.5);av();A.go(['B',4,8]);A.wait(1);av();A.go(['B',4,4])},
 (A,s)=>{A.hunt(s=>s.en.length);A.go(['D',4,4]);A.go(['F',4,7]);A.go(['F',6,6]);A.go(['F',7,6]);A.until(s=>!s.tw);A.go(['F',4,4]);A.go(['F',4,6]);A.until(s=>s.tw);A.until(s=>!s.tw);A.go(['F',4,4]);A.go(['F',2,6]);A.wait(4.5);A.go(['F',1,6]);A.until(s=>!s.tw);A.go(['T',4,4])},
 (A,s)=>{const tur=(y)=>{A.go([y,4,2]);A.sp();A.go([y,6,5]);A.until(s=>!s.tw);A.go([y,4,2]);A.until(s=>s.tw);A.until(s=>!s.tw);A.wait(.1)};tur('F');A.go(['L',4,5]);tur('L');A.go(['B',4,5]);tur('B');A.go(['R',4,5])},
 (A,s)=>{A.go(['F',2,3]);A.until(s=>!s.tw);A.go(['F',2,4]);A.until(s=>s.tw);A.until(s=>!s.tw);A.go(['F',2,5]);A.until(s=>!s.tw);A.go(['F',0,4]);A.until(s=>!s.tw);A.go(['L',4,4])},
 A=>{for(const g of [['T',3,3],['R',5,3],['L',2,3]]){A.go(['F',4,4]);A.wait(4.2);A.go(g);A.sp();A.wait(8.2)}A.go(['D',4,6])},
 (A,s)=>{const N={F:4,T:2,B:5,D:3};const bas=(y,z)=>{A.go([y,0,4]);A.until(s=>!s.tw);A.until(s=>s.e&&s.e.n===N[z]);A.sp();A.wait(.3)};const al=y=>{A.go([y,4,4]);A.wait(.3);A.go([y,7,4]);A.until(s=>s.e&&Math.hypot(...v3.add(s.e.p,s.G.cells[id2(s,y)].p,-1))<.4);A.sp();A.wait(.3)};A.wait(1.5);bas('F','T');al('T');A.wait(3);bas('T','B');al('B');A.wait(3);bas('B','D');A.go(['D',7,4])},
 (A,s)=>{A.hunt(s=>s.en.length);const vur=(k,g)=>{const i=s.G.at(s.G.cells[g].p,s.G.cells[g].n);let n=0;while(!s.tar[i]&&n++<12){A.face(k);A.fire();A.wait(.4)}};const Y=Object.keys(s.tar).map(Number);A.go(['R',2,4]);vur(['R',4,4],Y.find(i=>s.G.cells[i].f===1));A.go(['T',4,7]);vur(['T',4,3],Y.find(i=>s.G.cells[i].f===4));A.go(['L',4,0]);vur(['L',4,4],Y.find(i=>s.G.cells[i].f===3));A.until(s=>s.phase===1,4);A.boss()}
];
module.exports={kos,PLAN,LEVELS};
