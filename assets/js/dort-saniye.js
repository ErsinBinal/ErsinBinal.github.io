// Dört Saniye: çizim, karakterler, ses, girdi ve arayüz. Oyun kuralları dort-saniye-mantik.js içinde.
{
const $=i=>document.getElementById(i),T3=THREE,V=a=>new T3.Vector3(a[0],a[1],a[2]),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dusuk=/[?&#]dusuk/.test(location.href);
const ren=new T3.WebGLRenderer({canvas:$('c'),antialias:!dusuk,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;ren.toneMapping=T3.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;
const sc=new T3.Scene();{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');let q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#061320');q.addColorStop(.5,'#123245');q.addColorStop(1,'#0f1019');g.fillStyle=q;g.fillRect(0,0,1024,512);for(const [x,y,b,k] of [[290,250,240,'235,120,60,.2'],[760,190,300,'70,190,220,.30'],[520,400,240,'190,80,110,.28'],[840,350,170,'90,120,220,.2']]){q=g.createRadialGradient(x,y,0,x,y,b);q.addColorStop(0,`rgba(${k})`);q.addColorStop(1,`rgba(${k.replace(/,[.\d]+$/,',0')})`);g.fillStyle=q;g.fillRect(0,0,1024,512)}const t=new T3.CanvasTexture(c);t.mapping=T3.EquirectangularReflectionMapping;t.colorSpace=T3.SRGBColorSpace;sc.background=t}const cam=new T3.PerspectiveCamera(46,1,.1,120);
// --- ortam: metalin yansıtacağı stüdyo ışıkları
{const e=new T3.Scene();e.background=new T3.Color('#1c242c');const kutu=(x,y,z,w,h,d,c,k)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)};
 kutu(0,12,0,9,.4,9,'#fff4e0',9);kutu(-12,3,4,.4,9,7,'#9fd4ff',5);kutu(12,2,-3,.4,7,9,'#ffb478',4);kutu(0,-11,0,16,.4,16,'#33424e',1.2);kutu(3,4,13,8,4,.4,'#dfe9f2',3);
 const p=new T3.PMREMGenerator(ren);sc.environment=p.fromScene(e,.03).texture}
const sun=new T3.DirectionalLight('#fff0d8',2.6);sun.castShadow=true;sun.shadow.mapSize.set(dusuk?512:2048,dusuk?512:2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
const hem=new T3.HemisphereLight('#bcd6ea','#3a2c20',.55);sc.add(hem);
// yıldız tozu
{const n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=v3.nor([Math.random()-.5,Math.random()-.5,Math.random()-.5]);for(let k=0;k<3;k++)p[i*3+k]=a[k]*(35+Math.random()*25)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));sc.add(new T3.Points(g,new T3.PointsMaterial({color:'#8fa6b8',size:.16})))}
// --- dokular
const yuk=[];const tl=new T3.TextureLoader();const tx=(k,srgb)=>{let t;yuk.push(new Promise(r=>{t=tl.load('/assets/img/dort-saniye/'+k+'.jpg',r,undefined,r)}));t.wrapS=t.wrapT=T3.RepeatWrapping;if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=dusuk?1:8;return t};
const mat=(k,o)=>new T3.MeshStandardMaterial({map:tx(k+'-Color',1),normalMap:tx(k+'-NormalGL'),roughnessMap:tx(k+'-Roughness'),...o});
const mZem=mat('zem',{metalness:.4,roughness:1.1,normalScale:new T3.Vector2(1.3,1.3)}),mDuv=mat('duv',{metalness:.5,roughness:1,normalScale:new T3.Vector2(1.4,1.4)}),mSan=mat('san',{metalness:.35,roughness:1});
const mKoyu=new T3.MeshStandardMaterial({color:'#20262c',metalness:.8,roughness:.45}),mIsik=(c,k=2.2)=>new T3.MeshStandardMaterial({color:'#000',emissive:c,emissiveIntensity:k});
const TINT=['#dfe6ea','#58b4d8','#ef8a4e','#9cc25a','#f2c14a','#a583d8'].map(c=>new T3.Color(c));
// kenarı pahlı kutu
function pah(w,h,d,b){const s=new T3.Shape(),x=w/2-b,y=d/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new T3.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});g.translate(0,0,b);const u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<u.count;i++){const a=Math.abs(n.getZ(i))>.6?[p.getX(i),p.getY(i)]:Math.abs(n.getX(i))>.6?[p.getY(i),p.getZ(i)]:[p.getX(i),p.getZ(i)];u.setXY(i,a[0]*.5+.5,a[1]*.5+.5)}return g} // yerel z = yüzey normali
const gZem=pah(.985,.5,.985,.03),gDuv=pah(.98,.95,.98,.07),gSan=pah(.86,.8,.86,.05),gBuz=pah(.93,.32,.93,.05);
const im=(g,m,n)=>{const o=new T3.InstancedMesh(g,m,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T3.DynamicDrawUsage);o.setColorAt(0,TINT[0]);o.count=0;sc.add(o);return o};
const I={zem:im(gZem,mZem,486),duv:im(gDuv,mDuv,486),san:im(gSan,mSan,486),cok:im(gBuz,mSan,486)};
const cek=new T3.Mesh(new T3.BoxGeometry(1,1,1),mKoyu);cek.receiveShadow=true;sc.add(cek);
const golge=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T3.CanvasTexture(c)})();
const parla=(c,s,o=1)=>{const m=new T3.Sprite(new T3.SpriteMaterial({map:golge,color:c,blending:T3.AdditiveBlending,transparent:true,opacity:o,depthWrite:false}));m.scale.setScalar(s);return m};
// --- Karakter atölyesi: bütün modeller burada kodla kurulur, hazır model kullanılmaz.
// Yerel eksen: x sağ, y ileri, z yukarı.
let tohum=11;const rs=()=>(tohum=(tohum*16807)%2147483647)/2147483647,ar2=(a,b)=>a+(b-a)*rs();
const DK=dusuk?256:512;
// Boyalı yüzey dokusu: renk, kabartma (normal), pürüz ve metallik aynı çizimden çıkar.
function boya(renk,{metal='#8d959b',kir=.5,cizik=26,vida=1,yazi='',serit=0,yag=.35,oluk=1}={}){
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=DK;const g=c.getContext('2d');g.scale(DK/512,DK/512);return {c,g}},R=mk(),H=mk(),P=mk();
  R.g.fillStyle=renk;R.g.fillRect(0,0,512,512);H.g.fillStyle='#808080';H.g.fillRect(0,0,512,512);P.g.fillStyle='rgb(0,'+Math.round(yag*255)+',20)';P.g.fillRect(0,0,512,512);
  if(serit){R.g.save();R.g.beginPath();R.g.rect(40,392,432,64);R.g.clip();R.g.fillStyle='#e9a01e';R.g.fillRect(0,380,512,90);R.g.fillStyle='#17191c';for(let x=-60;x<560;x+=56){R.g.beginPath();R.g.moveTo(x,460);R.g.lineTo(x+28,460);R.g.lineTo(x+92,388);R.g.lineTo(x+64,388);R.g.fill()}R.g.restore()}
  if(yazi){R.g.fillStyle='#22272c';R.g.font='700 74px "Chakra Petch",Arial,sans-serif';R.g.fillText(yazi,64,150);R.g.font='500 22px "Chakra Petch",Arial,sans-serif';R.g.fillText('DÖRT SANİYE GERİ KAYIT',66,182)}
  // panel olukları
  if(oluk){H.g.strokeStyle='#1c1c1c';H.g.lineWidth=5;H.g.strokeRect(30,30,452,452);H.g.beginPath();H.g.moveTo(30,336);H.g.lineTo(300,336);H.g.lineTo(340,372);H.g.lineTo(482,372);H.g.stroke();R.g.strokeStyle='rgba(20,20,22,.55)';R.g.lineWidth=4;R.g.strokeRect(30,30,452,452);R.g.beginPath();R.g.moveTo(30,336);R.g.lineTo(300,336);R.g.lineTo(340,372);R.g.lineTo(482,372);R.g.stroke()}
  if(vida)for(const x of [58,454])for(const y of [58,454]){for(const [g,k] of [[R.g,'#5c646b'],[H.g,'#c8c8c8'],[P.g,'rgb(0,90,240)']]){g.fillStyle=k;g.beginPath();g.arc(x,y,13,0,7);g.fill()}H.g.strokeStyle='#202020';H.g.lineWidth=4;const a=rs()*3;H.g.beginPath();H.g.moveTo(x-Math.cos(a)*9,y-Math.sin(a)*9);H.g.lineTo(x+Math.cos(a)*9,y+Math.sin(a)*9);H.g.stroke();R.g.strokeStyle='#23282c';R.g.lineWidth=3;R.g.stroke()}
  // akmış kir ve is
  for(let i=0;i<70*kir;i++){const x=rs()*512,y=rs()*512,b=ar2(14,90),q=R.g.createRadialGradient(x,y,0,x,y,b);q.addColorStop(0,`rgba(48,38,28,${.12*kir+.03})`);q.addColorStop(1,'rgba(48,38,28,0)');R.g.fillStyle=q;R.g.fillRect(x-b,y-b,2*b,2*b);const p=P.g.createRadialGradient(x,y,0,x,y,b);p.addColorStop(0,'rgba(0,210,10,.3)');p.addColorStop(1,'rgba(0,210,10,0)');P.g.fillStyle=p;P.g.fillRect(x-b,y-b,2*b,2*b)}
  for(let i=0;i<16*kir;i++){const x=ar2(30,482),y=ar2(20,340),l=ar2(40,160),q=R.g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,`rgba(60,40,24,${.32*kir})`);q.addColorStop(1,'rgba(60,40,24,0)');R.g.fillStyle=q;R.g.fillRect(x,y,ar2(2,7),l)}
  // kenarlarda boya atması: alttaki metal görünür
  const at=(x,y,b)=>{const n=7,A=[...Array(n)].map((_,i)=>{const a=i/n*6.283,r=b*ar2(.45,1.1);return [x+Math.cos(a)*r,y+Math.sin(a)*r]});for(const [g,k] of [[R.g,metal],[H.g,'#5a5a5a'],[P.g,'rgb(0,95,235)']]){g.fillStyle=k;g.beginPath();A.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}};
  for(let i=0;i<150*kir;i++){const k=Math.floor(rs()*4),u=rs()*512,d=Math.pow(rs(),3)*26;at(...[[u,d],[u,512-d],[d,u],[512-d,u]][k],ar2(2,8))}for(let i=0;i<14*kir;i++)at(rs()*512,rs()*512,ar2(1.5,5));
  for(let i=0;i<cizik;i++){const x=rs()*512,y=rs()*512,a=rs()*6.28,l=ar2(12,90);for(const [g,k,w] of [[R.g,`rgba(210,215,220,${ar2(.1,.4)})`,1.2],[H.g,'rgba(70,70,70,.6)',1.4]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}
  const h=H.g.getImageData(0,0,DK,DK).data,N=document.createElement('canvas');N.width=N.height=DK;const ng=N.getContext('2d'),nd=ng.createImageData(DK,DK),o=nd.data;const gr=new Float32Array(DK*DK);for(let i=0;i<gr.length;i++)gr[i]=h[i*4]/255+rs()*.012;
  for(let y=0;y<DK;y++)for(let x=0;x<DK;x++){const i=y*DK+x,a=gr[y*DK+Math.max(0,x-1)]-gr[y*DK+Math.min(DK-1,x+1)],b=gr[Math.min(DK-1,y+1)*DK+x]-gr[Math.max(0,y-1)*DK+x],l=Math.hypot(a*2.2,b*2.2,1);o[i*4]=(a*2.2/l*.5+.5)*255;o[i*4+1]=(b*2.2/l*.5+.5)*255;o[i*4+2]=(1/l*.5+.5)*255;o[i*4+3]=255}ng.putImageData(nd,0,0);
  const t=(c,s)=>{const q=new T3.CanvasTexture(c);q.wrapS=q.wrapT=T3.RepeatWrapping;q.anisotropy=dusuk?1:8;if(s)q.colorSpace=T3.SRGBColorSpace;return q};
  return {map:t(R.c,1),normalMap:t(N),roughnessMap:t(P.c),metalnessMap:t(P.c),roughness:1,metalness:1}}
const bm2=(o,e={})=>new T3.MeshPhysicalMaterial({...o,clearcoat:.35,clearcoatRoughness:.35,...e});
const MK={beyaz:bm2(boya('#e4e3dc',{kir:.42})),yazili:bm2(boya('#e4e3dc',{kir:.42,yazi:'TİK-4'})),serit:bm2(boya('#e4e3dc',{kir:.5,serit:1})),turuncu:bm2(boya('#e0701a',{kir:.6,vida:0,oluk:0})),
  celik:new T3.MeshStandardMaterial(boya('#4a5259',{kir:.5,vida:0,oluk:0,yag:.42,cizik:60})),kara:new T3.MeshStandardMaterial({color:'#15181b',roughness:.62,metalness:.5}),krom:new T3.MeshStandardMaterial({color:'#c3c9cf',roughness:.2,metalness:1}),lastik:new T3.MeshStandardMaterial({color:'#0d0e10',roughness:.85,metalness:0}),
  cam:new T3.MeshPhysicalMaterial({color:'#06131c',roughness:.03,metalness:.1,clearcoat:1,clearcoatRoughness:.02,iridescence:.8,iridescenceIOR:1.6})};
MK.celik.metalness=1;MK.celik.roughness=1;
// köşeleri yumuşak kutu ile küre arası gövde: yön verilince yüzey noktası
const yuzey=(d,a,p)=>{const r=Math.pow(Math.pow(Math.abs(d[0]/a[0]),p)+Math.pow(Math.abs(d[1]/a[1]),p)+Math.pow(Math.abs(d[2]/a[2]),p),-1/p);return v3.mul(d,r)};
const dik=(q,a,p)=>v3.nor([0,1,2].map(i=>Math.sign(q[i])*Math.pow(Math.abs(q[i]/a[i]),p-1)/a[i]));
function govde(a,p){const g=new T3.SphereGeometry(1,48,32).rotateX(Math.PI/2),P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){const q=yuzey(v3.nor([P.getX(i),P.getY(i),P.getZ(i)]),a,p);P.setXYZ(i,...q);N.setXYZ(i,...dik(q,a,p))}const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*2);return g}
// gövdeye oturan, pahlı kenarlı, kalınlığı olan plaka. m: merkez yön, y: yukarı yön
function plaka(a,p,m,y,w,h,k=.03,ko=6,n=14){const F=v3.nor(m),U=v3.nor(v3.add(y,F,-v3.dot(y,F))),S=v3.cross(U,F),pos=[],nor=[],uv=[],ix=[];
  const nk=(u,v,kk)=>{const mx=Math.max(Math.abs(u),Math.abs(v))||1e-6,du=u/mx,dv=v/mx,s=mx<1e-5?0:mx*Math.pow(Math.pow(Math.abs(du),ko)+Math.pow(Math.abs(dv),ko),-1/ko);const x=du*s,z=dv*s,q=yuzey(v3.nor(v3.add(v3.add(F,S,x*w),U,z*h)),a,p),nn=dik(q,a,p);return {q:v3.add(q,nn,kk),n:nn,x,z,yan:v3.nor(v3.add(v3.mul(S,x/w),U,z/h))}};
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const o=nk(i/n*2-1,j/n*2-1,k);pos.push(...o.q);nor.push(...o.n);uv.push(o.x*.5+.5,o.z*.5+.5)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+1,q+n+2,q,q+n+2,q+n+1)}
  const ke=[];for(let i=0;i<n;i++)ke.push([i/n*2-1,-1]);for(let i=0;i<n;i++)ke.push([1,i/n*2-1]);for(let i=0;i<n;i++)ke.push([1-i/n*2,1]);for(let i=0;i<n;i++)ke.push([-1,1-i/n*2]);
  const c=pos.length/3,E=ke.length,ha=[[1,k,0],[1.018,k*.72,.7],[1.022,-.012,1]];for(const [gen,kk,t] of ha)for(const e of ke){const o=nk(e[0]*gen,e[1]*gen,kk);pos.push(...o.q);nor.push(...v3.nor(v3.add(v3.mul(o.n,1-t*.95),o.yan,t)));uv.push(o.x*.455+.5+t*.012,o.z*.455+.5+t*.012)}
  for(let r=0;r<2;r++)for(let i=0;i<E;i++){const q=c+r*E+i,s=c+r*E+(i+1)%E;ix.push(q,q+E,s,s,q+E,s+E)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
const torna=(n,s=36)=>new T3.LatheGeometry((n[n.length-1][1]<n[0][1]?[...n].reverse():n).map(q=>new T3.Vector2(q[0],q[1])),s).rotateX(Math.PI/2); // eksen z
const boru=(n,r=.012)=>new T3.TubeGeometry(new T3.CatmullRomCurve3(n.map(V)),18,r,8);
// iki nokta arasında mil / kol
function mil(a,b,r1,r2=r1,s=14){const A=V(a),B=V(b),g=new T3.CylinderGeometry(r2,r1,A.distanceTo(B),s);g.applyQuaternion(new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),B.clone().sub(A).normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function kiris(a,b,w,h,w2=w,h2=h){const A=V(a),B=V(b),g=new T3.BoxGeometry(1,A.distanceTo(B),1,1,1,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P.getY(i)>0;P.setX(i,P.getX(i)*(u?w2:w));P.setZ(i,P.getZ(i)*(u?h2:h))}g.computeVertexNormals();const y=B.clone().sub(A).normalize(),z=new T3.Vector3(0,0,1).addScaledVector(y,-y.z).normalize(),x=y.clone().cross(z);g.applyMatrix4(new T3.Matrix4().makeBasis(x,y,z));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
// aynı malzemeli sabit parçaları tek geometriye toplar
function birlestir(G,golgeli=1){const M=new Map();for(const o of [...G.children])if(o.isMesh&&!o.userData.ayri){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);if(!M.has(o.material))M.set(o.material,[]);M.get(o.material).push(g);G.remove(o)}
  M.forEach((L,m)=>{const g=new T3.BufferGeometry();for(const [k,s] of [['position',3],['normal',3],['uv',2]]){const n=L.reduce((a,x)=>a+x.attributes[k].array.length,0),A=new Float32Array(n);let i=0;for(const x of L){A.set(x.attributes[k].array,i);i+=x.attributes[k].array.length}g.setAttribute(k,new T3.BufferAttribute(A,s))}const o=new T3.Mesh(g,m);o.castShadow=!!golgeli;o.receiveShadow=!!golgeli;G.add(o)})}
// yankı hologramı: kenarı parlak, tarama çizgili
const mHol=new T3.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,vertexShader:'varying vec3 n,v,w;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-q.xyz);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform float t;varying vec3 n,v,w;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6),s=.75+.25*sin((w.x+w.y+w.z)*70.-t*9.);vec3 c=mix(vec3(.30,.10,.85),vec3(.88,.74,1.),f)*(1.+f);gl_FragColor=vec4(c*s,.34+.6*f);}'});
// --- yüz: nokta matris ekran
function yuzTuval(){const c=document.createElement('canvas');c.width=512;c.height=320;const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;const k=document.createElement('canvas');k.width=64;k.height=40;return {c,t,g:c.getContext('2d'),k:k.getContext('2d',{willReadFrequently:true}),s:''}}
function yuzCiz(y,mood,bl,renk){const k=mood+(bl?1:0)+renk;if(y.s===k)return;y.s=k;const g=y.k;g.fillStyle='#000';g.fillRect(0,0,64,40);g.fillStyle=g.strokeStyle='#fff';g.lineWidth=4;g.lineCap='round';
  for(const x of [18,46]){g.beginPath();if(bl){g.moveTo(x-7,21);g.lineTo(x+7,21);g.stroke()}else if(mood==='mutlu'){g.arc(x,25,8,3.5,5.95);g.stroke()}else if(mood==='kork'){g.moveTo(x-7,x<32?13:21);g.lineTo(x+7,x<32?21:13);g.stroke();g.beginPath();g.arc(x,26,4,0,7);g.fill()}else{g.roundRect(x-6,12,12,17,5);g.fill()}}
    const d=g.getImageData(0,0,64,40).data,o=y.g;o.fillStyle='#020507';o.fillRect(0,0,512,320);const c=mood==='kork'?'#ff5a3c':renk;for(let j=0;j<40;j++)for(let i=0;i<64;i++){const a=d[(j*64+i)*4]/255;o.globalAlpha=.07+.93*a;o.fillStyle=c;o.fillRect(i*8+1,j*8+1,6,6)}o.globalAlpha=1;y.t.needsUpdate=true}
// --- TİK: dört saniyelik belleği olan uçan bilgisayar
function tik(ek){const G=new T3.Group(),b=new T3.Group();G.add(b);const y=yuzTuval(),M=k=>ek?mHol:MK[k],A=[.335,.315,.285],p=3.4;
  const add=(g,m,x=0,y2=0,z=0,o=b,ay=0)=>{const q=new T3.Mesh(g,typeof m==='string'?M(m):m);q.position.set(x,y2,z);q.userData.ayri=ay;q.castShadow=!ek;o.add(q);return q};
  const pl=(m,u,w,h,k,mat,ko)=>add(plaka(A,p,m,u,w,h,k,ko),mat);
  add(govde(A,p),'celik');
  // zırh plakaları; aralarındaki boşluktan çelik şasi görünür
  pl([0,-.12,1],[0,1,0],.66,.62,.03,'yazili');pl([-1,-.1,.1],[0,0,1],.7,.62,.028,'beyaz');pl([1,-.1,.1],[0,0,1],.7,.62,.028,'beyaz');pl([0,-1,.16],[0,0,1],.7,.55,.03,'serit');
  pl([0,.98,.16],[0,0,1],.86,.72,.03,'beyaz',5);pl([0,.7,-.8],[0,1,0],.55,.24,.024,'turuncu');pl([0,-.8,-.85],[0,1,0],.6,.24,.024,'turuncu');
  // ekran: çerçeve, cam, görüntü
  pl([0,1,.15],[0,0,1],.74,.55,.043,'kara',4);
  const ekr=add(plaka(A,p,[0,1,.15],[0,0,1],.67,.48,.05,4,18),new T3.MeshPhysicalMaterial({color:'#030608',roughness:.06,metalness:.1,clearcoat:1,clearcoatRoughness:.03,emissive:'#fff',emissiveMap:y.t,emissiveIntensity:ek?1.6:2.1,transparent:!!ek,opacity:ek?.9:1}),0,0,0,b,1);
  // üst: dört saniye göstergesi
  add(torna([[0,.0],[.125,.0],[.135,-.008],[.135,-.03]],40),'kara',0,-.05,.343);add(new T3.TorusGeometry(.132,.008,8,40),'krom',0,-.05,.34);
  const led=[];for(let i=0;i<4;i++){const t=new T3.TorusGeometry(.092,.017,8,14,1.12);t.rotateZ(Math.PI/2-1.12-i*Math.PI/2-.22);led.push(add(t,ek?mHol:new T3.MeshStandardMaterial({color:'#1a1208',emissive:'#ffa42a',emissiveIntensity:.1,roughness:.4}),0,-.05,.346,b,1))}
  add(torna([[0,.022],[.03,.02],[.042,.008],[.042,-.01]],24),'krom',0,-.05,.343);
  // mercek kümesi, alın sağında
  {const k=new T3.Group();const q=(g,m,z=0,x=0,y2=0)=>add(g,m,x,y2,z,k);q(torna([[0,-.03],[.062,-.03],[.066,.0],[.066,.03],[.058,.036],[.05,.036],[.046,.02]],32),'kara');q(new T3.TorusGeometry(.058,.006,8,32),'krom',.036);q(new T3.SphereGeometry(.046,24,12,0,6.3,0,1.2).rotateX(Math.PI/2),'cam',.004);q(torna([[0,.0],[.024,0],[.026,.024],[.018,.026]],20),'celik',0,-.095,-.012);q(new T3.SphereGeometry(.017,14,8),ek?mHol:mIsik('#ff3b24',2.6),.02,-.095,-.012);k.position.set(.17,.235,.31);k.rotation.x=-1.02;k.scale.setScalar(.92);k.updateMatrix();for(const o of [...k.children]){o.updateMatrix();o.applyMatrix4(k.matrix);b.add(o)}}
  // arka: soğutma kanatları, pil, anten
  for(let i=-3;i<4;i++)add(new T3.BoxGeometry(.018,.075,.2),'celik',i*.034,-.365,.12);add(new T3.BoxGeometry(.27,.03,.022),'krom',0,-.375,.225);add(new T3.BoxGeometry(.27,.03,.022),'krom',0,-.375,.015);
  add(pah(.26,.085,.09,.015).rotateX(Math.PI/2),'turuncu',0,-.31,-.1);for(let i=0;i<3;i++)add(new T3.BoxGeometry(.03,.012,.018),ek?mHol:mIsik('#6dff9a',2.2),-.05+i*.05,-.398,-.1);
  add(torna([[0,.05],[.018,.05],[.022,.02],[.03,.012],[.03,-.02]],16),'kara',-.21,-.2,.3);add(mil([-.21,-.2,.33],[-.235,-.25,.58],.006,.004,8),'krom');add(new T3.SphereGeometry(.015,12,8),ek?mHol:mIsik('#ffb52e',3),-.235,-.25,.585);
  // yan iticiler: kapalı gövdeli, pervanesiz iyon motoru
  const kol=[],jet=[];for(const s of [-1,1]){const k=new T3.Group();k.position.set(s*.47,-.04,-.02);b.add(k);const q=(g,m,x=0,y2=0,z=0)=>add(g,m,x,y2,z,k);
    q(torna([[0,.135],[.05,.13],[.085,.11],[.1,.08],[.104,.045],[.098,.04],[.098,.03],[.108,.026],[.112,-.03],[.106,-.07],[.098,-.075],[.098,-.085],[.09,-.12],[.078,-.13],[.072,-.12],[.07,-.08]],40),'celik');q(torna([[.1115,.012],[.1165,.008],[.1185,-.03],[.1125,-.036]],40),'turuncu');q(new T3.TorusGeometry(.101,.007,8,40),'krom',0,0,.036);q(new T3.TorusGeometry(.1,.008,8,40),'kara',0,0,-.08);
    for(let i=0;i<6;i++){const a=i*1.0472;q(new T3.BoxGeometry(.03,.02,.03),'kara',0,0,0).applyMatrix4(new T3.Matrix4().makeRotationZ(a).multiply(new T3.Matrix4().makeTranslation(0,.076,.106)))}
    for(let i=1;i<4;i++)q(new T3.TorusGeometry(.02*i,.004,6,24),'celik',0,0,-.112);
    const j=add(new T3.CircleGeometry(.068,28).rotateX(Math.PI),ek?mHol:new T3.MeshBasicMaterial({color:'#7fe6ff'}),0,0,-.098,k,1);j.castShadow=false;jet.push(j);if(!ek){const h=parla('#54cfff',.34,.55);h.position.z=-.19;k.add(h);jet.push(h)}
    q(mil([-s*.17,0,.03],[-s*.09,0,.02],.03,.024),'celik');q(mil([-s*.17,.05,-.03],[-s*.09,.03,-.01],.011),'krom');q(new T3.CylinderGeometry(.036,.036,.09,18),'kara',-s*.105,0,.02);birlestir(k,!ek);kol.push(k)}
  add(boru([[-.2,-.27,.02],[-.3,-.33,-.02],[-.4,-.24,-.02],[-.44,-.12,0]]),'lastik');add(boru([[.2,-.27,.02],[.3,-.33,-.02],[.4,-.24,-.02],[.44,-.12,0]]),'lastik');add(boru([[-.2,-.27,-.02],[-.31,-.31,-.07],[-.4,-.21,-.06],[-.44,-.1,-.03]],.008),'turuncu');
  // alt: ana itici ve katlanmış iki kol
  add(torna([[.17,.03],[.17,-.0],[.15,-.02],[.135,-.02],[.13,-.045],[.112,-.05],[.1,-.09],[.085,-.095],[.08,-.06],[0,-.05]],36),'celik',0,0,-.27);add(new T3.TorusGeometry(.15,.008,8,36),'krom',0,0,-.288);
  {const j=add(new T3.CircleGeometry(.078,28).rotateX(Math.PI),ek?mHol:new T3.MeshBasicMaterial({color:'#7fe6ff'}),0,0,-.35,b,1);j.castShadow=false;jet.push(j)}
  for(const s of [-1,1]){const k=new T3.Group();k.position.set(s*.2,.2,-.25);b.add(k);const q=(g,m,x=0,y2=0,z=0)=>add(g,m,x,y2,z,k);q(new T3.SphereGeometry(.036,16,12),'kara');q(kiris([0,0,0],[s*.045,.1,-.075],.034,.034,.028,.028),'beyaz');q(new T3.CylinderGeometry(.024,.024,.05,16).rotateZ(Math.PI/2),'krom',s*.045,.1,-.075);q(kiris([s*.045,.1,-.075],[-s*.02,.2,-.05],.026,.026,.02,.02),'celik');q(mil([s*.02,.03,-.015],[s*.02,.14,-.055],.006),'krom');
    for(const t of [-1,1]){q(kiris([-s*.02,.2,-.05],[-s*.03+t*.026,.235,-.05],.012,.018),'kara');q(kiris([-s*.03+t*.026,.235,-.05],[-s*.035+t*.01,.275,-.05],.012,.016,.006,.012),'krom')}birlestir(k,!ek);kol.push(k)}
  birlestir(b,!ek);G.userData={b,y,jet,ek,kol,led,ekr};b.scale.setScalar(1.12);sc.add(G);return G}
// --- takipçi: altı bacaklı devriye makinesi
const mZirh=new Map(),zirh=a=>{if(!mZirh.has(a))mZirh.set(a,boya(a?'#b9852a':'#5b6150',{kir:1.1,cizik:50,yag:.5,vida:1}));return mZirh.get(a)};
function lens(add,x,y,z,r,yon,o){const k=new T3.Group();const q=(g,m,zz=0)=>{const e=new T3.Mesh(g,m);e.position.z=zz;k.add(e)};q(torna([[0,-r],[r*1.35,-r],[r*1.5,-r*.4],[r*1.5,r*.5],[r*1.3,r*.7],[r*1.05,r*.7],[r,r*.3]],28),MK.kara);q(new T3.TorusGeometry(r*1.28,r*.1,8,28),MK.krom,r*.68);q(new T3.SphereGeometry(r,20,12),mIsikK,0);q(new T3.SphereGeometry(r*.42,14,10),mIsikS,r*.72);k.position.set(x,y,z);k.quaternion.setFromUnitVectors(new T3.Vector3(0,0,1),V(v3.nor(yon)));k.updateMatrix();for(const e of [...k.children]){e.updateMatrix();e.applyMatrix4(k.matrix);o.add(e)}}
const mIsikK=new T3.MeshPhysicalMaterial({color:'#2a0402',emissive:'#ff2412',emissiveIntensity:1.5,roughness:.05,clearcoat:1}),mIsikS=mIsik('#ffb09a',4);
function takipci(a){const G=new T3.Group(),b=new T3.Group();G.add(b);const m=bm2(zirh(a),{clearcoat:.1}),A=[.24,.29,.135],p=3.4,add=(g,mm,x=0,y=0,z=0,o=b)=>{const q=new T3.Mesh(g,mm);q.position.set(x,y,z);o.add(q);return q};
  add(govde(A,p),MK.celik);for(const [d,u,w,h,k] of [[[0,0,1],[0,1,0],1.32,.72,.05],[[0,1.55,1],[0,1,0],1.05,.6,.036],[[0,-1.55,1],[0,1,0],1.05,.6,.036],[[0,-1,-.02],[0,0,1],.62,.3,.03]])add(plaka(A,p,d,u,w,h,k,5,12),m);for(const s of [-1,1]){add(plaka(A,p,[s,.0,.12],[0,0,1],.98,.34,.034,5,12),m);add(plaka(A,p,[s*.9,1,.05],[0,0,1],.2,.3,.03,5,8),MK.kara)}
  add(plaka(A,p,[0,0,1],[0,1,0],.5,.34,.066,5,8),MK.kara);for(let i=-2;i<3;i++)add(new T3.BoxGeometry(.09,.012,.012),MK.krom,0,i*.02,.205);
  add(pah(.2,.1,.1,.015).rotateX(-Math.PI/2),MK.kara,0,.26,.06);lens(add,0,.35,.07,.05,[0,1,.35],b);lens(add,-.1,.31,.09,.022,[-.3,1,.5],b);lens(add,.1,.31,.09,.022,[.3,1,.5],b);{const h=parla('#ff3a24',.5,.6);h.position.set(0,.42,.1);b.add(h)}
  for(let i=-2;i<3;i++)add(new T3.BoxGeometry(.016,.08,.05),MK.celik,i*.03,-.335,.05);add(boru([[-.12,-.2,.14],[-.17,-.02,.19],[-.12,.18,.15]],.009),MK.lastik);add(boru([[.12,-.2,.14],[.17,-.02,.19],[.12,.18,.15]],.009),MK.lastik);add(mil([.09,-.2,.15],[.11,-.26,.36],.005,.003,6),MK.krom);
  for(const s of [-1,1])for(const t of [-1,1])add(kiris([s*.05,.33,.0],[s*(.05+t*.0),.43,-.05],.02,.02,.008,.012),MK.krom);
  const ba=[];for(const x of [-1,1])[.17,0,-.17].forEach((y,i)=>{const l=new T3.Group();l.position.set(x*.21,y,.0);const e=(1-i)*.12,D=[x*.17,e,.13],T=[x*.3,e*1.9,-.27],q=(g,mm,X=0,Y=0,Z=0)=>add(g,mm,X,Y,Z,l);
    q(new T3.SphereGeometry(.046,16,12),MK.kara);q(kiris([0,0,0],D,.05,.06,.04,.045),m);q(mil([x*.03,e*.2-.03,-.015],[x*.15,e*.9-.03,.085],.011),MK.krom);q(mil([x*.03,e*.2-.03,-.015],[x*.09,e*.55-.03,.035],.017),MK.kara);q(new T3.CylinderGeometry(.034,.034,.066,16),MK.celik,...D);q(new T3.CylinderGeometry(.014,.014,.075,10),MK.krom,...D);
    q(kiris(D,v3.add(v3.mul(D,.35),v3.mul(T,.65)),.036,.045,.028,.03),MK.celik);q(kiris(v3.add(v3.mul(D,.45),v3.mul(T,.55)),T,.022,.024,.006,.006),MK.krom);birlestir(l);l.userData={x,y};b.add(l);ba.push(l)});
  birlestir(b);G.userData={b,ba,m};sc.add(G);return G}
// --- Bekçi: önü kalın kalkanlı, arkasında açık reaktör
function bekci(){const G=new T3.Group(),b=new T3.Group();G.add(b);const m=bm2(boya('#5a2a22',{kir:1.2,cizik:70,yag:.45,serit:1}),{clearcoat:.15}),c2=bm2(boya('#6d747a',{kir:1,cizik:90,yag:.4}),{clearcoat:.1}),A=[.62,.58,.42],K=[.86,.84,.6],p=3.6,add=(g,mm,x=0,y=0,z=0,o=b)=>{const q=new T3.Mesh(g,mm);q.position.set(x,y,z);o.add(q);return q};
  add(govde(A,p),MK.celik);add(plaka(A,p,[0,-.15,1],[0,1,0],.78,.95,.06,5),m);for(const s of [-1,1]){add(plaka(A,p,[s,-.05,.3],[0,0,1],.7,.62,.05,5),m);add(plaka(A,p,[s*.95,-1,.1],[0,0,1],.24,.5,.05,5),c2);add(plaka(A,p,[s*.9,.1,1.05],[0,1,0],.26,.8,.05,5),c2)}for(let i=-3;i<4;i++)add(new T3.BoxGeometry(.05,.3,.05),MK.kara,i*.075,-.1,.49);
  // kalkan: beş parça, araları açık
  for(const [d,w,h] of [[[0,1,-.05],.36,.44],[[-.8,.9,-.05],.33,.52],[[.8,.9,-.05],.33,.52],[[-.36,.85,.72],.31,.24],[[.36,.85,.72],.31,.24]])add(plaka(K,p,d,[0,0,1],w,h,.07,5,12),d[2]>.5?m:c2);
  for(const s of [-1,1]){add(mil([s*.3,.35,.1],[s*.5,.72,.12],.05),MK.kara);add(mil([s*.3,.35,-.12],[s*.5,.72,-.1],.035),MK.krom)}add(mil([0,.4,.2],[0,.78,.3],.05),MK.krom);
  lens(add,0,.74,.52,.12,[0,1,.75],b);lens(add,-.26,.6,.6,.045,[-.3,1,1],b);lens(add,.26,.6,.6,.045,[.3,1,1],b);{const g=parla('#ff3a24',1.2,.6);g.position.set(0,.85,.62);b.add(g)}
  // reaktör
  const z=add(new T3.SphereGeometry(.19,28,18),mIsik('#ffb52e',2.4),0,-.66,.12);z.userData.ayri=1;add(torna([[.33,.16],[.36,.12],[.36,-.08],[.3,-.12],[.27,-.08],[.25,.0]],36).rotateX(Math.PI/2),MK.celik,0,-.56,.12);for(const [r,y] of [[.3,-.6],[.27,-.7],[.2,-.8]])add(new T3.TorusGeometry(r,.02,10,40).rotateX(Math.PI/2),MK.krom,0,y,.12);
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,C=Math.cos(a),S2=Math.sin(a);add(boru([[C*.33,-.56,.12+S2*.33],[C*.3,-.72,.12+S2*.3],[C*.16,-.83,.12+S2*.16]],.016),MK.kara)}const zg=parla('#ffb52e',1.5,.6);zg.position.set(0,-.85,.15);b.add(zg);
  for(const s of [-1,1]){add(torna([[0,.2],[.05,.2],[.07,.17],[.07,-.1],[.09,-.14]],20),MK.celik,s*.3,-.32,.48);add(new T3.TorusGeometry(.06,.012,8,20),MK.krom,s*.3,-.32,.66);add(boru([[s*.3,-.5,.3],[s*.46,-.62,.2],[s*.34,-.66,.1]],.028),MK.lastik);add(boru([[s*.5,-.1,.3],[s*.66,.2,.36],[s*.52,.55,.4]],.024),MK.lastik)}
  for(const x of [-1,1])for(const [y,e] of [[.32,.26],[-.02,.02],[-.36,-.26]]){const O=[x*.48,y,-.12],D=[x*.86,y+e*.7,.16],T=[x*1.02,y+e*1.3,-.72];add(new T3.SphereGeometry(.11,18,14),MK.kara,...O);add(kiris(O,D,.13,.15,.1,.11),m);add(mil(v3.add(O,[0,.08,-.06]),v3.add(D,[0,.05,-.08]),.026),MK.krom);add(new T3.CylinderGeometry(.085,.085,.17,20),MK.celik,...D);add(new T3.CylinderGeometry(.035,.035,.19,12),MK.krom,...D);add(kiris(D,T,.1,.11,.045,.05),c2);add(torna([[0,.04],[.05,.04],[.1,-.03],[.1,-.05],[0,-.05]],18),MK.kara,...T)}
  birlestir(b);G.userData={b,z,m};b.scale.setScalar(.94);sc.add(G);return G}
const mP=tik(0),mE=tik(1);

// --- oyun parçaları: her hücrede gerekirse bir nesne
const ob={};
function nesne(ch){const G=new T3.Group(),A=(g,m,z=0,x=0,y=0)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;G.add(o);return o};G.userData.ch=ch;const U=G.userData;
  if(ch==='o'){U.r=A(new T3.IcosahedronGeometry(.2,0),new T3.MeshPhysicalMaterial({color:'#8ff4ff',emissive:'#23c7e6',emissiveIntensity:1.5,roughness:.08,metalness:.1,clearcoat:1}),.6);U.h=A(new T3.TorusGeometry(.32,.022,10,40),new T3.MeshStandardMaterial({color:'#e8b04a',metalness:1,roughness:.22}),.6);const s=parla('#43dcff',1.6,.6);s.position.z=.6;G.add(s);A(new T3.CylinderGeometry(.3,.36,.1,28).rotateX(Math.PI/2),mKoyu,.05)}
  if(ch==='X'){A(new T3.TorusGeometry(.42,.07,14,48),new T3.MeshStandardMaterial({color:'#39434c',metalness:1,roughness:.3}),.06);U.d=A(new T3.CircleGeometry(.38,40),new T3.MeshBasicMaterial({color:'#24434b'}),.05);U.i=A(new T3.CylinderGeometry(.34,.4,2.4,32,1,true).rotateX(Math.PI/2),new T3.MeshBasicMaterial({color:'#5fe9ff',transparent:true,opacity:.22,side:2,blending:T3.AdditiveBlending,depthWrite:false}),1.2);U.i.castShadow=false}
  if(ch==='a'){A(pah(.86,.08,.86,.02),mKoyu);U.t=A(pah(.66,.12,.66,.03),new T3.MeshStandardMaterial({color:'#0c3b44',emissive:'#1ec8e0',emissiveIntensity:.6,roughness:.4}),.04)}
  if(ch==='A'||ch==='Z'){const c=ch==='A'?'#35d9f2':'#ff4a3d';for(const s of [-1,1]){const q=A(pah(.12,1.15,.9,.03),mKoyu,0,s*.44,0);}U.k=new T3.Group();G.add(U.k);for(let i=-2;i<3;i++){const b=new T3.Mesh(new T3.CylinderGeometry(.045,.045,1,12).rotateX(Math.PI/2),mIsik(c,2.6));b.position.set(i*.17,0,.5);U.k.add(b)}const s=parla(c,1.5,.45);s.position.z=.6;U.k.add(s)}
  if('RSU'.includes(ch)){A(new T3.CylinderGeometry(.44,.47,.1,36).rotateX(Math.PI/2),new T3.MeshStandardMaterial({color:'#e0a02c',metalness:1,roughness:.3}),.05);U.r=A(new T3.TorusGeometry(.24,.05,10,30,4.6),mIsik('#ffd36b',2.4),.13);const o=new T3.Mesh(new T3.ConeGeometry(.1,.17,10),mIsik('#ffd36b',2.4));o.position.set(Math.cos(4.6)*.24,Math.sin(4.6)*.24,0);o.rotation.z=4.6;U.r.add(o);U.q=A(new T3.RingGeometry(.5,.6,48,1,0,6.28),new T3.MeshBasicMaterial({color:'#c49bff',side:2}),.14);U.q.visible=false}
  if(ch==='W'){A(gDuv,mDuv);U.m=mIsik('#ffb52e',1.4);for(const r of [.78,-.78]){const c=new T3.Mesh(new T3.BoxGeometry(1.02,.09,.05),U.m);c.rotation.z=r;c.position.z=.96;G.add(c)}}
  if('wKH'.includes(ch)){U.m=new T3.MeshStandardMaterial({color:'#6b3f22',emissive:'#3fe0ff',emissiveIntensity:0,metalness:.7,roughness:.4});U.kol=[];for(let d=0;d<4;d++){const a=d*Math.PI/2,k=A(pah(.56,.1,.2,.03),U.m,0,Math.cos(a)*.25,Math.sin(a)*.25);k.rotation.z=a;U.kol.push(k)}
    if(ch==='w')A(new T3.CylinderGeometry(.15,.15,.12,20).rotateX(Math.PI/2),U.m,.05);
    else{A(new T3.CylinderGeometry(.42,.46,.12,36).rotateX(Math.PI/2),mKoyu,.06);U.t=mIsik(ch==='K'?'#5fe9ff':'#ff5a3a',2);A(ch==='K'?new T3.TorusGeometry(.28,.06,12,36):new T3.SphereGeometry(.26,28,18),U.t,ch==='K'?.16:.24);U.s=parla('#fff',1.7,.5);U.s.position.z=.4;G.add(U.s)}}
  if(ch==='T'){A(gDuv,mDuv);U.y=[];const mt=U.m=mIsik('#ff7a2a',.5);A(new T3.CylinderGeometry(.34,.34,.06,32).rotateX(Math.PI/2),mt,.97);for(const [x,y,r] of [[.5,0,0],[-.5,0,0],[0,.5,1],[0,-.5,1]]){const c=new T3.CylinderGeometry(.26,.26,.05,28);if(!r)c.rotateZ(Math.PI/2);A(c,mt,.5,x,y)}}
  if(ch==='Y'){A(new T3.CylinderGeometry(.36,.46,.24,8).rotateX(Math.PI/2),mKoyu,.12);U.r=A(new T3.OctahedronGeometry(.28,0),new T3.MeshStandardMaterial({color:'#ff6a3c',emissive:'#ff3a14',emissiveIntensity:1.6,roughness:.15}),.68);U.h=A(new T3.TorusGeometry(.4,.03,8,36),mIsik('#ff8a4a',2),.68);const s=parla('#ff5a2a',1.8,.55);s.position.z=.7;G.add(s);U.s=s}
  if(ch==='L'){A(new T3.CylinderGeometry(.3,.4,.6,24).rotateX(Math.PI/2),mKoyu,.3);A(new T3.SphereGeometry(.24,24,16),mIsik('#ff2a1a',2.4),.62);U.r=new T3.Group();U.r.position.z=.45;for(const s of [1,-1]){const b=new T3.Mesh(new T3.CylinderGeometry(.035,.035,3.4,10).rotateZ(Math.PI/2),new T3.MeshBasicMaterial({color:'#ffd2c8'}));b.position.x=s*1.7;const h=new T3.Mesh(new T3.CylinderGeometry(.13,.13,3.4,12,1,true).rotateZ(Math.PI/2),new T3.MeshBasicMaterial({color:'#ff2a1a',transparent:true,opacity:.45,blending:T3.AdditiveBlending,depthWrite:false}));h.position.x=s*1.7;U.r.add(b,h)}G.add(U.r)}
  if(ch==='f'){A(pah(.8,.05,.8,.015),mKoyu);U.m=new T3.MeshStandardMaterial({color:'#0a1418',emissive:'#6fb8ff',emissiveIntensity:0});for(const a of [-.24,0,.24])A(new T3.BoxGeometry(.62,.07,.05),U.m,.07,0,a);U.s=parla('#8fc8ff',1.3,0);U.s.position.z=.3;G.add(U.s)}
  if(ch==='c')return null;return G.children.length?G:null}
const Q=(n,f)=>{const z=V(n),y=V(f).addScaledVector(z,-z.dot(V(f))).normalize(),x=y.clone().cross(z);return new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(x,y,z))};
let S,li=0,ens=new Map(),bm=null,buls=[],mins=[],hols=[],par=[],hal=[],son=0,sars=0,dur=1,sF=new T3.Vector3(),sN=new T3.Vector3(0,0,1),sU=new T3.Vector3(0,1,0),sA=5,ilk=1,snd=true,ac,joy={x:0,y:0},keys={},fire=0,sp=0,acc=0,oynat=null,ipz=0,kab=null,yMood='',yT=0,bitti={};
try{bitti=JSON.parse(localStorage.getItem('dort-saniye.v1')||'{}')||{}}catch(e){}
// yankı izi
const izN=60,izG=new T3.BufferGeometry();izG.setAttribute('position',new T3.BufferAttribute(new Float32Array(izN*3),3));const iz=new T3.Points(izG,new T3.PointsMaterial({color:'#a978ff',size:.13,map:golge,transparent:true,opacity:.8,blending:T3.AdditiveBlending,depthWrite:false}));iz.frustumCulled=false;sc.add(iz);
// parçacık havuzu
const pc=[...Array(160)].map(()=>{const m=new T3.Mesh(new T3.BoxGeometry(1,1,1),new T3.MeshStandardMaterial({color:'#999',metalness:.6,roughness:.5}));m.visible=false;sc.add(m);return {m,v:new T3.Vector3(),t:0}});let pi=0;
function sac(p,n,k,renk,hiz=3,boy=.09,isik=0){for(let i=0;i<k;i++){const q=pc[pi++%pc.length];q.m.visible=true;q.m.position.copy(V(p)).addScaledVector(V(n),.4);q.m.scale.setScalar(boy*(.5+Math.random()));q.m.material.color.set(renk);q.m.material.emissive.set(isik?renk:'#000');q.m.material.emissiveIntensity=2;q.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(hiz).addScaledVector(V(n),hiz*.6);q.n=V(n);q.t=.5+Math.random()*.4;q.s=q.m.scale.x}}
const hv=[...Array(10)].map(()=>{const m=new T3.Mesh(new T3.RingGeometry(.8,1,48),new T3.MeshBasicMaterial({transparent:true,side:2,blending:T3.AdditiveBlending,depthWrite:false}));m.visible=false;sc.add(m);return {m,t:0}});let hi=0;
function halka(p,n,c,r=1.4){const h=hv[hi++%hv.length];h.m.visible=true;h.m.material.color.set(c);h.m.position.copy(V(p)).addScaledVector(V(n),.15);h.m.quaternion.setFromUnitVectors(new T3.Vector3(0,0,1),V(n));h.t=1;h.r=r}
// --- ses
function bip(f,t,ty,v,to,d=0){if(!snd||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+d;o.type=ty;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+t)}
let gur;function pat(t,v,f){if(!snd||!ac)return;if(!gur){gur=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=gur.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource(),q=ac.createBiquadFilter(),a=ac.createGain(),n=ac.currentTime;s.buffer=gur;q.type='lowpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(80,n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(q).connect(a).connect(ac.destination);s.start();s.stop(n+t)}
const say=(t,s=4.5)=>{$('say').textContent=t;$('say').classList.remove('g');ipz=s};
const ilkler={};const bir=(k,t)=>{if(!ilkler[k]){ilkler[k]=1;say(t,5)}};
const OL={
 fire:e=>{bip(e.who==='e'?620:900,.12,'square',.035,200);if(e.who==='e'&&S.L.fire)bir('ef','Yankın da ateş ediyor: 4 saniye önceki atışın.')},
 hit:e=>{sac(e.p,e.n,5,'#ffcf7a',3,.05,1);bip(260,.05,'square',.03,120)},clang:e=>{sac(e.p,e.n,6,'#fff2c0',4,.04,1);bip(1700,.16,'triangle',.06,1300);bir('cl'+(e.boss||0),e.boss?'Önü zırhlı. Arkasındaki sarı çekirdeğe vur.':'Zırhlıya ateş işlemiyor. Mayın bırak.')},
 break:e=>{sac(e.p,e.n,e.big?26:14,e.big?'#ff6a3c':'#8a4a2a',e.big?6:4,.16,e.big);pat(.35,.25,900);sars=Math.max(sars,e.big?.35:.12)},kill:e=>{sac(e.p,e.n,e.boss?60:16,'#ff7a4a',e.boss?8:4,.12,1);halka(e.p,e.n,'#ff8a4a',e.boss?5:1.6);pat(e.boss?1.4:.4,.35,1400);sars=Math.max(sars,e.boss?.8:.2);dur=e.boss?.25:.5},
 bosshit:e=>{sac(e.p,e.n,18,'#ffb52e',5,.09,1);pat(.25,.3,1800);bip(150,.2,'sawtooth',.08,60);sars=.25;dur=.4},boom:e=>{halka(e.p,e.n,'#ffb52e',2.6);sac(e.p,e.n,24,'#ffb52e',6,.1,1);pat(.7,.45,1600);sars=.4;dur=.4},
 mine:e=>{bip(300,.12,'square',.05,160);if(e.who==='e')bir('em','Yankın da mayın bıraktı.')},holo:e=>{halka(e.p,e.n,'#7dffcf');bip(500,.4,'sine',.07,1300)},blink:e=>{halka(e.p,e.n,'#c49bff');halka(e.q,e.qn,'#c49bff',2);bip(300,.25,'triangle',.12,1700)},
 core:e=>{halka(e.p,e.n,'#5fe9ff',2);sac(e.p,e.n,12,'#8ff4ff',4,.06,1);[660,880,1320].forEach((f,i)=>bip(f,.22,'triangle',.09,0,i*.07));yMood='mutlu';yT=1.2;if(e.left)say(e.left+' çekirdek kaldı.',2)},ready:()=>{say('Çıkış açıldı.',3);[523,659,784].forEach((f,i)=>bip(f,.4,'sine',.07,0,.25+i*.1))},
 open:e=>{bip(200,.3,'sine',.09,420);if(e.big)say('İki hedef birlikte yandı. Kapı açıldı.',3)},shut:()=>bip(400,.25,'sine',.06,180),ping:()=>{bip(1200,.5,'sine',.09);bir('pi','Hedef 1,6 saniye yanık kalır. Yankın 4 saniye sonra onu yeniden vuracak.')},
 pad:e=>{if(e.who==='e')bir('pe','Yankın da düğmeye bastı, dilim yeniden döndü.')},twist:()=>{pat(.9,.3,500);bip(60,.8,'sawtooth',.09,110);sars=.12},twistend:()=>{pat(.2,.4,300);sars=.22},
 lamp:e=>{if(e.art){bip(700+e.y*180,.35,'triangle',.1);if(e.y<e.n)say(e.y+' lamba yandı, '+(e.n-e.y)+' kaldı.',2.5)}else bip(420,.35,'sine',.08,160)},
 hurt:e=>{yMood='kork';yT=1;sars=.4;bip(300,.35,'sawtooth',.09,70);const f={laser:'Işın çarptı.',shock:'Elektrikli zemin çarptı. Işığı sönünce geç.',fall:'Boşluğa düştün.'}[e.why];if(f)say(f,2.5)},see:()=>bip(700,.1,'square',.03,950),orb:()=>bip(180,.3,'sawtooth',.05,340),crack:e=>pat(.18,.12,700),drop:()=>pat(.3,.12,300),fall:()=>bip(600,.6,'sine',.09,80),
 shell:()=>{patlat();pat(1.6,.5,1200);sars=.9;say('Kabuk dağıldı. Bekçi burada.',3)},dead:()=>{bip(200,.9,'sawtooth',.1,40);{const s=S;setTimeout(()=>S===s&&panel('dead'),700)}},won:()=>{[523,659,784,1047,1319].forEach((f,i)=>bip(f,.35,'triangle',.1,0,i*.1));yMood='mutlu';yT=9;if(!oynat){const t=S.t;bitti[li]=Math.min(bitti[li]||999,t);try{localStorage.setItem('dort-saniye.v1',JSON.stringify(bitti))}catch(e){}}{const s=S;setTimeout(()=>S===s&&panel('won'),900)}}};
function temiz(){for(const k in ob){sc.remove(ob[k]);delete ob[k]}ens.forEach(m=>sc.remove(m));ens.clear();if(bm){sc.remove(bm);bm=null}}
function patlat(){ // dış kabuk savrulur
  kab={t:0,l:[]};const N=9;geo(9).cells.forEach((c,i)=>{if(i%2)return;const m=new T3.Mesh(i%3?gZem:gDuv,i%3?mZem:mDuv);m.position.copy(V(c.p));m.quaternion.copy(Q(AX[c.n],AX[FR[c.f].u]));sc.add(m);kab.l.push({m,v:V(c.p).multiplyScalar(1.1+Math.random()).add(new T3.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(4)),w:new T3.Vector3(Math.random(),Math.random(),Math.random()).multiplyScalar(5)})});temiz()}
function basla(i){li=i;temiz();if(kab){kab.l.forEach(o=>sc.remove(o.m));kab=null}S=new Sim(LEVELS[i]);ilk=1;acc=0;oynat=null;fire=sp=0;for(const k in ilkler)delete ilkler[k];$('pan').hidden=true;say(LEVELS[i].ozet,6);$('fi').hidden=!S.L.fire;$('sp').hidden=!S.L.sp;$('sp').querySelector('span').textContent={mine:'Mayın',holo:'Hologram',blink:'Işınlan'}[S.L.sp]||'';
  $('yan').textContent='Yön: WASD ya da oklar'+(S.L.fire?' · Ateş: Boşluk':'')+(S.L.sp?' · '+$('sp').textContent+': E':'')+' · Baştan: R';hud(1)}
let hS='';function hud(z){const k=S.hp+'|'+S.got+'|'+S.en.length+'|'+(S.boss?S.boss.hp:'')+S.phase+'|'+S.yanan+Object.values(S.tar).filter(Boolean).length;if(k===hS&&!z)return;hS=k;$('can').innerHTML=[0,1,2].map(i=>`<i class="${i<S.hp?'':'y'}"></i>`).join('');$('can').setAttribute('aria-label','Can '+S.hp);
  $('cek').textContent=S.L.clear?'Takipçi '+S.en.length:S.phase?(S.boss?'Bekçi '+S.boss.hp:''):S.L.g?'Üreteç '+Object.values(S.tar).filter(x=>x>0).length+'/3':S.lamba?'Lamba '+S.yanan+'/'+S.lamba:'Çekirdek '+S.got+'/'+S.total}
function panel(k){const p=$('pan');p.hidden=false;const L=LEVELS[li];$('git').hidden=false;
  if(k==='menu'){$('pb').textContent='Dört Saniye';$('pt').textContent='Tik küpün üzerinde. Yankısı onu dört saniye geriden izliyor ve yaptığı her şeyi tekrarlıyor.';$('git').textContent=S&&!S.over&&S.t>1?'Devam et':'Başla'}
  if(k==='dead'){$('pb').textContent='Yeniden dene';$('pt').textContent=L.ipucu;$('git').textContent='Baştan'}
  if(k==='won'){$('pb').textContent=li<LEVELS.length-1?'Bölüm bitti':'Bekçi yenildi';$('pt').textContent=L.ad+': '+S.t.toFixed(1).replace('.',',')+' saniye.'+(bitti[li]?' En iyi süren '+bitti[li].toFixed(1).replace('.',',')+'.':'');$('git').textContent=li<LEVELS.length-1?'Sonraki bölüm':'Başa dön'}
  p.dataset.k=k;$('lv').innerHTML=LEVELS.map((l,i)=>`<button data-i="${i}" class="${i===li?'on':''}">${l.ad}<small>${bitti[i]?bitti[i].toFixed(1).replace('.',',')+' sn':'—'}</small></button>`).join('');$('git').focus()}
// --- küpü yerleştir
const ALTIN=new T3.Color('#ffb01e').multiplyScalar(1.6),mt=new T3.Matrix4(),q0=new T3.Quaternion(),one=new T3.Vector3(1,1,1),ps=new T3.Vector3(),FQ=FR.map(f=>Q(AX[f.n],AX[f.u])),kr=new T3.Color();
function kup(t){const G=S.G,tw=S.tw,ea=tw?(k=>k*k*(3-2*k))(Math.min(1,tw.k)):0,rq=tw&&new T3.Quaternion().setFromAxisAngle(V(AX[tw.ax*2]),tw.s*ea*Math.PI/2);let n={zem:0,duv:0,san:0,cok:0};const koy=(o,m,c)=>{const i=n[o]++;I[o].setMatrixAt(i,m);I[o].setColorAt(i,c)};let on=null;if(S.L.tw&&!tw){let d=1.9;S.tile.forEach((h,i)=>{if('RSU'.includes(h)){const m=v3.dist(G.cells[i].p,S.p.p);if(m<d){d=m;on=S.L.tw['RSU'.indexOf(h)]}}})}const parlak=.42+.2*Math.sin(t*5);secili=on;
  G.cells.forEach((c,i)=>{const h=S.tile[i];if(h==='_'&&!ob[i])return;const don=tw&&S.layer(c.p,c.n,tw.ax)===tw.l;const kk=(zz,s=1)=>{ps.copy(V(c.p)).addScaledVector(V(AX[c.n]),zz);q0.copy(FQ[c.f]);if(don){ps.applyQuaternion(rq);q0.premultiply(rq)}return mt.compose(ps,q0,one.clone().setScalar(s))};
    kr.copy(TINT[S.tint[i]]);if((c.x+c.y)%2)kr.multiplyScalar(.9);const sec=on&&S.layer(c.p,c.n,on.ax)===on.l;if(sec)kr.lerp(ALTIN,parlak);
    if(h==='c'){const cr=S.crum[i];if(cr===undefined)koy('cok',kk(-.32),kr.set('#ffffff'));else if(cr>-1.2){const d=cr<0?-cr*cr*5:Math.sin(t*50)*.02;koy('cok',kk(-.32+d,cr<0?Math.max(.05,1+cr*.7):1),kr.set('#ff9a6a'))}}
    else if(h!=='_')koy('zem',kk(-.5),kr);
    if(h==='#'){kr.copy(TINT[S.tint[i]]);if(sec)kr.lerp(ALTIN,parlak);koy('duv',kk(0),kr)}if(h==='%')koy('san',kk(0),kr.set('#ffd2ae'));
    let o=ob[i];if(o&&o.userData.ch!==h){sc.remove(o);delete ob[i];o=null}if(!o&&!'.#%_c'.includes(h)){o=nesne(h);if(o){ob[i]=o;sc.add(o)}}
    if(o){kk(0);o.position.copy(ps);o.quaternion.copy(q0);can(o.userData,i,t,o)}});
  for(const k in I){I[k].count=n[k];I[k].instanceMatrix.needsUpdate=true;if(I[k].instanceColor)I[k].instanceColor.needsUpdate=true}
  // boşluklu bölümlerde ortada küçük çekirdek, dolu küpte iç blok
  const bos=S.tile.includes('_');cek.scale.setScalar(bos?G.N*.42:G.N-.98)}
function can(U,i,t,o){const c=U.ch;if(c==='o'){U.r.rotation.set(t,t*1.3,0);U.h.rotation.set(1.1+Math.sin(t)*.3,t*1.7,0)}
  if('wKH'.includes(c)){const F=FR[S.G.cells[i].f],N=S.G.nb[i],p=S.G.cells[i],D=[0,1,2,3,4,5].filter(d=>(d>>1)!==(p.n>>1));if(!S.tw)[F.r,F.u,F.r^1,F.u^1].forEach((d,j)=>U.kol[j].visible='wKH'.includes(S.tile[N[D.indexOf(d)]]));const a=S.pow.has(i);U.m.emissiveIntensity=a?1.5+.5*Math.sin(t*6-v3.len(v3.add(p.p,[0,0,S.G.H],-1))*1.6):0;if(c==='H'){U.t.emissive.set(a?'#6dff9a':'#ff5a3a');U.t.emissiveIntensity=a?3.5:.6;U.s.material.color.set(a?'#6dff9a':'#ff5a3a')}}
  if(c==='X'){const a=S.acik();U.i.visible=a;U.d.material.color.set(a?'#8ff4ff':'#24434b');U.i.material.opacity=.18+.08*Math.sin(t*4)}
  if(c==='a'){const b=S.occ('a');U.t.position.z=b?-.03:.04;U.t.material.emissiveIntensity=b?3:.6+.25*Math.sin(t*3)}
  if(c==='A'||c==='Z'){const a=c==='A'?S.doorA:S.zOpen;U.z=(U.z===undefined?0:U.z)+((a?-1.15:0)-(U.z||0))*.2;U.k.position.z=U.z;U.k.visible=U.z>-1.05}
  if('RSU'.includes(c)){U.r.rotation.z=-t*1.4;let k=-1;const H=S.hist,G=S.G;let on=S.pads.e===c;for(let j=0;j<H.length;j+=4){const h=S.tile[G.at(H[j].p,H[j].n)]===c;if(h&&!on){k=j;break}on=h}U.q.visible=k>=0;if(k>=0){const kal=(k+LAG-H.length)/LAG;U.q.geometry.setDrawRange(0,Math.max(6,Math.floor(48*kal)*6))}}
  if(c==='T'){const a=S.zOpen||S.tar[i]>0;U.m.emissive.set(a?'#6dff9a':'#ff7a2a');U.m.emissiveIntensity=a?3.5:.7}
  if(c==='Y'){const a=S.tar[i];U.r.visible=U.s.visible=!a;U.r.rotation.z=t*1.5;U.h.rotation.set(1.2,t*2,0);U.h.visible=!a}
  if(c==='L'){const l=S.las.find(l=>l.c===i);if(l)U.r.rotation.z=l.a}
  if(c==='f'){const s=S.shock();U.m.emissiveIntensity=s===2?5:s===1?(Math.sin(t*40)>0?2:.2):.08;U.s.material.opacity=s===2?.45+.3*Math.random():0}}
function yerle(m,o,h,tw,rq){const p=V(o.p),n=V(v3.nor(o.p.map(x=>Math.sign(x)*Math.pow(Math.abs(x)/S.G.H,7))));const N=V(AX[o.n]);n.lerp(N,.25).normalize();p.addScaledVector(n,h);const q=Q([n.x,n.y,n.z],o.f);if(rq&&S.layer(o.p,o.n,tw.ax)===tw.l){p.applyQuaternion(rq);q.premultiply(rq)}m.position.copy(p);m.quaternion.slerp(q,m.userData.y0?.35:1);m.userData.y0=1;return n}
// açılmış küp haritası: yalnız Devre bölümünde
let secili=null,hrT=0;const HR=$('hr'),hx=HR.getContext('2d'),YER={F:[1,1],R:[2,1],B:[3,1],L:[0,1],T:[1,0],D:[1,2]};
function harita(dt){HR.hidden=!S.lamba;if(HR.hidden||S.tw||(hrT-=dt)>0)return;hrT=.1;const N=S.G.N,k=10;hx.clearRect(0,0,HR.width,HR.height);const kon=c=>{const [a,b]=YER[FC[c.f][0]];return [(a*(N+.4)+c.x)*k,(b*(N+.4)+c.y)*k]};
  S.G.cells.forEach((c,i)=>{const h=S.tile[i];if(h==='_')return;const [x,y]=kon(c),s=secili&&S.layer(c.p,c.n,secili.ax)===secili.l,a=S.pow.has(i);hx.fillStyle=s?'#9a6a14':'#3a4550';hx.fillRect(x,y,k-1,k-1);
    const r={'#':'#8b96a0','%':'#8b5a3a',W:'#ff8a3a',o:'#5fe9ff',X:S.acik()?'#5fe9ff':'#7e9aa3',R:'#ffd36b',S:'#ffd36b',U:'#ffd36b',w:a?'#5fe9ff':'#e08a4a',K:'#ffffff',H:a?'#6dff9a':'#ff5a3a',c:'#7a3428'}[h];if(!r)return;hx.fillStyle=r;const b='#%Wc'.includes(h)?0:h==='w'?1:-2;
    if('oXRSUH'.includes(h)){hx.beginPath();hx.arc(x+4.5,y+4.5,7,0,7);h==='X'?(hx.lineWidth=3,hx.strokeStyle=r,hx.stroke()):hx.fill()}else hx.fillRect(x+b,y+b,k-1-2*b,k-1-2*b)});
  for(const [o,r] of [[S.e,'#b98cff'],[S.p,'#ffffff']])if(o){const [x,y]=kon(S.G.cells[S.G.at(o.p,o.n)]);hx.beginPath();hx.arc(x+4.5,y+4.5,9,0,7);hx.fillStyle=r;hx.fill();hx.lineWidth=3;hx.strokeStyle='#0b0e12';hx.stroke()}}
let sZ=1,boslu=0;const okM=new T3.Mesh((()=>{const s=new T3.Shape();s.moveTo(-.17,-.12);s.lineTo(0,.14);s.lineTo(.17,-.12);s.lineTo(0,-.04);s.closePath();return new T3.ShapeGeometry(s)})(),new T3.MeshBasicMaterial({color:'#ffc24a',transparent:true,opacity:.95,side:2}));sc.add(okM);let okT=0,okC=-1,okB=-1;
// en yakın amaca giden ilk hücre
function amac(){const G=S.G,c=G.at(S.p.p,S.p.n),is=i=>S.boss?i===G.at(S.boss.p,S.boss.n):S.L.clear?S.en.some(e=>G.at(e.p,e.n)===i):S.tile[i]==='o'||(S.tile[i]==='Y'&&!S.tar[i])||(S.tile[i]==='X'&&S.acik());const pr=new Map([[c,-1]]),q=[c];for(let k=0;k<q.length;k++){if(is(q[k])){let a=q[k],n=0;while(pr.get(a)!==c&&pr.get(a)>=0){a=pr.get(a);n++}okC=a;okB=n;return}for(const m of G.nb[q[k]])if(!pr.has(m)&&(S.tile[m]!=='#'&&S.tile[m]!=='_')){pr.set(m,q[k]);q.push(m)}}okC=-1}
function ciz(t,dt){boslu=v3.len(S.p.v)<.25&&!S.over?boslu+dt:0;const tw=S.tw,rq=tw&&new T3.Quaternion().setFromAxisAngle(V(AX[tw.ax*2]),tw.s*(k=>k*k*(3-2*k))(Math.min(1,tw.k))*Math.PI/2);
  kup(t);const P=S.p,U=mP.userData;yerle(mP,{...P,f:boslu>.7?v3.add(v3.mul(P.u,-1),v3.cross(P.u,AX[P.n]),.25):P.f},.62+(RM?0:Math.sin(t*2.6)*.04),tw,rq);
  const r=v3.cross(P.f,AX[P.n]);U.b.rotation.x+=((-v3.dot(P.v,P.f)*.085)-U.b.rotation.x)*.18;U.b.rotation.y+=((v3.dot(P.v,r)*.12)-U.b.rotation.y)*.18;mP.visible=S.over!=='dead'&&!(S.inv>0&&Math.sin(t*38)>.2&&!S.over);
  yT-=dt;if(yT<=0)yMood=S.en.some(e=>v3.dist(e.p,P.p)<2.2)?'kork':'';yuzCiz(U.y,yMood,t%3.7<.12,'#6ff0ff');U.kol.forEach((k,i)=>k.rotation.x=i<2?-v3.dot(P.v,P.f)*.09:Math.sin(t*2.2+i*3)*.1);U.jet.forEach(j=>{if(j.isSprite)j.material.opacity=.45+v3.len(P.v)*.08+.1*Math.sin(t*31)});{const n=S.e?4:Math.min(4,S.hist.length/60);U.led.forEach((l,i)=>l.material.emissiveIntensity=n>=i+1?2.6:n>i?.15+2*(n-i)*(Math.sin(t*14)*.5+.5):.08)}mHol.uniforms.t.value=t;
  mE.visible=!!S.e;if(S.e){yerle(mE,S.e,.62+Math.sin(t*2.6+1)*.04,tw,rq);yuzCiz(mE.userData.y,'',t%4.1<.12,'#e6d4ff')}else mE.userData.y0=0;
  if((okT-=dt)<=0){okT=.2;amac()}okM.visible=okC>=0&&okB>1&&!tw&&!S.over;if(okM.visible){const C=S.G.cells[okC],N=AX[P.n];let d=v3.add(C.p,P.p,-1);if(C.n!==P.n)d=v3.add(AX[C.n],d,.2);d=v3.nor(v3.add(d,N,-v3.dot(d,N)));okM.position.copy(V(P.p)).addScaledVector(V(N),.12).addScaledVector(V(d),.85+.06*Math.sin(t*6));okM.quaternion.slerp(Q(N,d),.3)}
  const pa=izG.attributes.position;for(let i=0;i<izN;i++){const h=S.hist[Math.floor(i/izN*S.hist.length)];if(h)pa.setXYZ(i,h.p[0]+AX[h.n][0]*.18,h.p[1]+AX[h.n][1]*.18,h.p[2]+AX[h.n][2]*.18);else pa.setXYZ(i,0,0,0)}pa.needsUpdate=true;iz.visible=!tw;
  // düşmanlar
  const go=new Set();for(const e of S.en){go.add(e.k);let m=ens.get(e.k);if(!m){m=takipci(e.a);ens.set(e.k,m)}const y=e.w&&e.st<=0;yerle(m,e,.3+Math.abs(Math.sin(t*9+e.k))*(y?.05:0),tw,rq);m.userData.ba.forEach((l,i)=>l.rotation.z=y?Math.sin(t*16+(i%2?3.14:0))*.3:0);m.userData.m.emissive.set(e.hit>0?'#aa4030':'#000')}
  ens.forEach((m,k)=>{if(!go.has(k)){sc.remove(m);ens.delete(k)}});
  if(S.boss){if(!bm)bm=bekci();yerle(bm,S.boss,.75+Math.sin(t*2)*.06);bm.userData.m.emissive.set(S.boss.hit>.85?'#ff5533':'#000');bm.userData.z.material.emissiveIntensity=2+Math.sin(t*8)*1.2}else if(bm){sc.remove(bm);bm=null}
  havuz(buls,S.bul,b=>{const G=new T3.Group();const s=parla('#fff',.55);const m=new T3.Mesh(new T3.SphereGeometry(.09,12,8),new T3.MeshBasicMaterial({color:'#fff'}));G.add(s,m);G.userData.s=s;return G},(m,b)=>{m.position.copy(V(b.p)).addScaledVector(V(AX[b.n]),.5);m.userData.s.material.color.set(b.who==='p'?'#ffb52e':b.who==='e'?'#a978ff':'#ff3a24');m.scale.setScalar(b.who==='m'?1.9:1)});
  havuz(mins,S.min,()=>{const G=new T3.Group();const a=new T3.Mesh(new T3.CylinderGeometry(.24,.3,.12,20).rotateX(Math.PI/2),mKoyu);a.position.z=.06;a.castShadow=true;const b=new T3.Mesh(new T3.SphereGeometry(.1,14,10),mIsik('#ffb52e',3));b.position.z=.14;G.add(a,b);G.userData.b=b;return G},(m,b)=>{m.position.copy(V(b.p));m.quaternion.setFromUnitVectors(new T3.Vector3(0,0,1),V(AX[b.n]));m.userData.b.material.emissiveIntensity=Math.sin(S.L.fuse?b.t*b.t*6+b.t*8:t*12)>0?4:.4});
  havuz(hols,S.hol,()=>{const m=new T3.Mesh(new T3.SphereGeometry(.4,20,14),new T3.MeshBasicMaterial({color:'#7dffcf',wireframe:true,transparent:true,opacity:.55}));return m},(m,b)=>{m.position.copy(V(b.p)).addScaledVector(V(AX[b.n]),.62);m.rotation.y=t*2;m.scale.setScalar(1+.1*Math.sin(t*14))});
  for(const q of pc)if(q.t>0){q.t-=dt;q.v.addScaledVector(q.n,-9*dt);q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*9;q.m.scale.setScalar(q.s*Math.min(1,Math.max(.01,q.t*3)));if(q.t<=0)q.m.visible=false}
  for(const h of hv)if(h.t>0){h.t-=dt*2.2;h.m.scale.setScalar(.2+h.r*(1-h.t));h.m.material.opacity=Math.max(0,h.t);if(h.t<=0)h.m.visible=false}
  if(kab){kab.t+=dt;kab.l.forEach(o=>{o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=o.w.x*dt;o.m.rotation.y+=o.w.y*dt});if(kab.t>2.6){kab.l.forEach(o=>sc.remove(o.m));kab=null}}
  // kamera: Tik'in üstünde ve arkasında; küp ufku kenardan kıvrılır
  const ku=[P.u],K=tw?P:S.G.move(P.p,P.n,v3.mul(P.v,.38),ku);const n=V(v3.nor(K.p.map(x=>Math.sign(x)*Math.pow(Math.abs(x)/S.G.H,4.5))));if(tw&&S.layer(P.p,P.n,tw.ax)===tw.l){/* dilim dönerken kamera sabit */}let u=V(ku[0]);u.addScaledVector(n,-u.dot(n)).normalize();const as=innerWidth/innerHeight,uzH=as<1?(tw?1.72:1.28):1;const f=V(K.p);const kp=Math.min(1,Math.abs(v3.dot(K.p,ku[0]))/S.G.H),ar=5.4*(1-.95*Math.pow(kp,2.5));f.addScaledVector(n,.3);const k=ilk||RM?1:1-Math.exp(-dt*8);if(ilk)sZ=uzH;sZ+=(uzH-sZ)*k;const uz=sZ;if(ilk){sF.copy(f);sN.copy(n);sU.copy(u);sA=ar}
  // önce hedefler yumuşatılır, kamera sonra hesaplanır: Tik hep kadrajda kalır
  sF.lerp(f,k);sN.lerp(n,k).normalize();sU.lerp(u,k);sU.addScaledVector(sN,-sU.dot(sN)).normalize();sA+=(ar-sA)*k;ilk=0;
  cam.position.copy(sF).addScaledVector(sN,(8.4+(5.4-sA)*.35)*uz).addScaledVector(sU,-sA*uz);const bak=sF.clone().addScaledVector(sU,as<1?.1:.45);cam.quaternion.setFromRotationMatrix(new T3.Matrix4().lookAt(cam.position,bak,sU));if(sars>0&&!RM){sars-=dt*1.6;const s=Math.max(0,sars)*.35;cam.position.add(new T3.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(s))}
  const sag=u.clone().cross(n);sun.position.copy(f).addScaledVector(n,14).addScaledVector(sag,-8).addScaledVector(u,6);sun.target.position.copy(f);hem.position.copy(n)}
function havuz(a,l,mk,up){while(a.length<l.length){const m=mk();sc.add(m);a.push(m)}a.forEach((m,i)=>{m.visible=i<l.length;if(m.visible)up(m,l[i])})}
let kf=0;function girdi(){let x=joy.x,y=joy.y;if(keys.l)x--;if(keys.r)x++;if(keys.u)y++;if(keys.d)y--;const o={x,y,fire:fire||keys.f||kf,sp:sp||keys.s};if(kf>0)kf--;if(sp>0)sp--;return o}
function kare(ms){requestAnimationFrame(kare);const t=ms/1000,dt=Math.min(.05,t-son);son=t;if(!S)return;if(dt>.026&&!document.hidden)yavas+=dt;else yavas=Math.max(0,yavas-dt*2);if(yavas>1.5&&olcek>.45){yavas=0;olcek*=.8;boy()}const dur0=!$('pan').hidden&&!S.over;
  if(!dur0){acc+=dt*dur;dur+=(1-dur)*Math.min(1,dt*9);while(acc>=DT){acc-=DT;adim()}}
  if(ipz>0&&(ipz-=dt)<=0)$('say').classList.add('g');hud();$('sp').querySelector('i').style.transform=`scaleY(${S.L.sp?Math.max(0,S.sp/({mine:1.6,holo:6,blink:.6}[S.L.sp])):0})`;ciz(t,dt);harita(dt);ren.render(sc,cam)}
function adim(){let g;if(oynat){const r=oynat.shift();if(!r){oynat=null;return}g={x:r[0],y:r[1],fire:r[2],sp:r[3]}}else g=girdi();S.step(g);for(const e of S.ev)OL[e.k]&&OL[e.k](e);S.ev=[]}
let olcek=1,yavas=0;const boy=()=>{ren.setPixelRatio((dusuk?.6:Math.min(2,devicePixelRatio||1))*olcek);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?54:46;cam.updateProjectionMatrix()};addEventListener('resize',boy);boy();
// --- girdiler
const TUS={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'f',KeyE:'s',ShiftLeft:'s'};
const sesAc=()=>{try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume()}catch(e){}};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(!$('pan').hidden)return;const k=TUS[e.code];if(k){e.preventDefault();sesAc();keys[k]=1;if(k==='f')kf=8;if(k==='s')sp=8}else if(e.code==='KeyR')basla(li);else if(e.code==='Escape'){panel('menu')}});
addEventListener('keyup',e=>{const k=TUS[e.code];if(k)keys[k]=0});addEventListener('blur',()=>{keys={};joy={x:0,y:0};fire=0});
let jp=null;const jb=$('joy').firstElementChild;$('c').addEventListener('pointerdown',e=>{sesAc();if(jp!==null)return;jp=e.pointerId;$('c').setPointerCapture(jp);jp0=[e.clientX,e.clientY];if(e.pointerType!=='mouse'){$('joy').style.cssText=`left:${e.clientX-64}px;top:${e.clientY-64}px;bottom:auto`}});let jp0=[0,0];
$('c').addEventListener('pointermove',e=>{if(e.pointerId!==jp)return;let x=(e.clientX-jp0[0])/46,y=(e.clientY-jp0[1])/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy=l<.18?{x:0,y:0}:{x,y:-y};jb.style.transform=`translate(${x*34}px,${y*34}px)`});
const bir2=e=>{if(e.pointerId!==jp)return;jp=null;joy={x:0,y:0};jb.style.transform='';$('joy').style.cssText=''};$('c').addEventListener('pointerup',bir2);$('c').addEventListener('pointercancel',bir2);
$('fi').onpointerdown=e=>{e.preventDefault();sesAc();fire=1;kf=8};for(const k of ['pointerup','pointercancel','pointerleave'])$('fi').addEventListener(k,()=>fire=0);$('sp').onpointerdown=e=>{e.preventDefault();sesAc();sp=8};
$('ip').onclick=()=>{say(S.L.ipucu,9);$('ip').blur()};$('me').onclick=()=>panel('menu');$('so').onclick=e=>{snd=!snd;e.target.textContent=snd?'Ses açık':'Ses kapalı';e.target.setAttribute('aria-pressed',snd);e.target.blur()};
$('lv').onclick=e=>{const b=e.target.closest('button');if(b){sesAc();basla(+b.dataset.i)}};
$('git').onclick=()=>{sesAc();const k=$('pan').dataset.k;if(k==='menu'&&S&&!S.over&&S.t>1)$('pan').hidden=true;else basla(k==='won'?(li+1)%LEVELS.length:li)};
self.__dortSaniye={get S(){return S},basla};
Promise.all(yuk).then(()=>{basla(0);panel('menu');requestAnimationFrame(kare)});
}
