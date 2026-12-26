// L'accampamento romano: arrivo, tracciato, fossa e terrapieno, palizzata, tende, notte, partenza.
// Tutto è funzione del tempo t, così si può saltare avanti e indietro tra le fasi.
(function(){
const PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const L=34,RR=8,GATE=3.3; // semilato, raggio degli angoli, mezza larghezza delle porte
const STAGES=[
 {t:0,n:'L’arrivo',d:'L’esercito marcia su tre colonne. Davanti a tutti sono già partiti gli esploratori e gli agrimensori, a scegliere un luogo aperto e vicino all’acqua.',cam:[0,40,.45,.3,50]},
 {t:15,n:'Il tracciato',d:'Al centro si pianta la groma, uno strumento con quattro fili a piombo per tracciare angoli retti. Una bandiera bianca segna la tenda del comandante, quelle rosse le strade.',cam:[0,1,-.5,.4,27]},
 {t:27,n:'Fossa e terrapieno',d:'Metà dell’esercito scava, l’altra metà resta schierata a proteggerla. La terra della fossa, gettata all’interno, diventa il terrapieno.',cam:[-24,-24,-2.5,.36,34]},
 {t:43,n:'La palizzata',d:'Ogni legionario porta con sé uno o più pali appuntiti. Piantati fitti in cima al terrapieno e intrecciati, formano il vallo.',cam:[26,-26,2.5,.3,30]},
 {t:55,n:'Le tende',d:'Prima si alza il pretorio, la tenda del comandante, poi le altre in file regolari: una ogni otto uomini, in pelle. Il campo è sempre uguale, così ognuno trova il suo posto anche al buio.',cam:[0,0,-.55,.7,84]},
 {t:70,n:'La notte',d:'Si accendono i fuochi. Le sentinelle fanno quattro turni di guardia e la parola d’ordine passa di mano in mano su una tavoletta, la tessera.',cam:[-13,-17.7,1.4,.24,15]},
 {t:86,n:'Tre squilli all’alba',d:'Al primo squillo si smontano le tende, partendo da quella del comandante. Al secondo si caricano i muli. Al terzo si parte.',cam:[0,-2,-.4,.5,66]},
 {t:100,n:'Verso la battaglia',d:'Le coorti escono dalla porta pretoria, quella rivolta al nemico, e vanno a schierarsi.',cam:[0,-38,2.62,.2,30]}];
const END=121;
const sdf=(x,z)=>{const q=L-RR,a=Math.abs(x)-q,b=Math.abs(z)-q;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-RR};
const inGate=(x,z)=>Math.min(Math.abs(x),Math.abs(z))<GATE;
// quattro tratti di perimetro tra una porta e l'altra: punto e normale verso l'esterno
function corner(k,u){const a=L-RR-GATE,arc=PI/2*RR,tot=2*a+arc;let s=u*tot,x,z,nx,nz;if(s<a){x=GATE+s;z=L;nx=0;nz=1}else if(s<a+arc){const h=(s-a)/RR;nx=Math.sin(h);nz=Math.cos(h);x=L-RR+nx*RR;z=L-RR+nz*RR}else{x=L;z=L-RR-(s-a-arc);nx=1;nz=0}
 const c=[1,0,-1,0][k],n=[0,1,0,-1][k];return [x*c+z*n,-x*n+z*c,nx*c+nz*n,-nx*n+nz*c]}
const LEN=2*(L-RR-GATE)+PI/2*RR;
function create(X){const {V,scene,M,POOL,put,tex,H}=X,G=new V.Group();G.visible=false;scene.add(G);
 // gruppi con altezza che cresce: aO = quanto si alza ogni vertice quando il lavoro è finito
 const grow=(mat,u)=>{mat.onBeforeCompile=s=>{s.uniforms.gp=u;s.vertexShader='attribute float aO;uniform float gp;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=aO*gp;')};return mat};
 const pD={value:0},earth=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8a6746';g.fillRect(0,0,128,128);for(let i=0;i<1400;i++){g.fillStyle=['#5f4229','#a98560','#7a583a','#c09c72'][i%4]+'aa';const r=1+Math.random()*4;g.fillRect(Math.random()*128,Math.random()*128,r,r)}const t=new V.CanvasTexture(c);t.wrapS=t.wrapT=V.RepeatWrapping;t.colorSpace=V.SRGBColorSpace;return t})();
 const strip=(prof,col)=>{const p=[],n=[],o=[],uv=[],ix=[],c=[],N=56;for(let k=0;k<4;k++)for(let j=0;j<prof.length-1;j++){const [d0,h0]=prof[j],[d1,h1]=prof[j+1],b=p.length/3,dx=d1-d0,dy=h1-h0,l=Math.hypot(dx,dy);for(let i=0;i<=N;i++){const q=corner(k,i/N);for(const [d,h] of [[d0,h0],[d1,h1]]){const x=q[0]+q[2]*d,z=q[1]+q[3]*d;p.push(x,H(x,z)+.02,z);o.push(h);n.push(-dy/l*q[2],dx/l,-dy/l*q[3]);uv.push(i/N*LEN/4,d/2);const s=col(h);c.push(s,s*.97,s*.93)}if(i<N){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}}
  // testate dei tratti, ai lati delle porte
  for(let k=0;k<4;k++)for(const e of [0,1]){const q=corner(k,e),b=p.length/3,s=e?-1:1,tx=-q[3]*s,tz=q[2]*s;for(const [d,h] of prof){const x=q[0]+q[2]*d,z=q[1]+q[3]*d;for(const f of [0,1]){p.push(x,H(x,z)+.02,z);o.push(h*f);n.push(tx,0,tz);uv.push(d/3,h*f/2);c.push(.7,.68,.64)}}for(let i=0;i<prof.length-1;i++){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(p,3));g.setAttribute('normal',new V.Float32BufferAttribute(n,3));g.setAttribute('uv',new V.Float32BufferAttribute(uv,2));g.setAttribute('color',new V.Float32BufferAttribute(c,3));g.setAttribute('aO',new V.Float32BufferAttribute(o,1));g.setIndex(ix);return g};
 const eM=grow(new V.MeshStandardMaterial({map:earth,vertexColors:true,roughness:1,side:V.DoubleSide}),pD);
 const ditch=new V.Mesh(strip([[2.0,0],[3.7,-1.75],[4.3,-1.75],[6.1,0]],h=>h<-1?.5:.95),eM),agger=new V.Mesh(strip([[-3.6,0],[-2.3,1.25],[.3,1.25],[1.7,0]],h=>h>1?1.12:.92),eM);
 for(const m of [ditch,agger]){m.receiveShadow=true;m.frustumCulled=false;G.add(m)}agger.castShadow=true;agger.customDepthMaterial=(()=>{const d=new V.MeshDepthMaterial({depthPacking:V.RGBADepthPacking,side:V.DoubleSide});grow(d,pD);return d})();
 const top=(x,z)=>{if(inGate(x,z))return 0;const s=sdf(x,z),p=pD.value;if(s>2&&s<6.1)return -1.75*p*(s<3.7?(s-2)/1.7:s>4.3?(6.1-s)/1.8:1);if(s>-3.6&&s<1.7)return 1.25*p*(s<-2.3?(s+3.6)/1.3:s>.3?(1.7-s)/1.4:1);return 0};
 // palizzata: 24 squadre lavorano insieme
 const wood=new V.MeshStandardMaterial({color:'#8a6238',roughness:.9}),sg=new V.CylinderGeometry(.075,.085,1.7,5);sg.translate(0,.85,0);const tip=new V.ConeGeometry(.08,.28,5);tip.translate(0,1.83,0);
 const merge=(a,b)=>{const g=new V.BufferGeometry(),P=[],N=[],I=[];let o=0;for(const q of [a,b]){P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);for(const i of q.index.array)I.push(i+o);o+=q.attributes.position.count}g.setAttribute('position',new V.Float32BufferAttribute(P,3));g.setAttribute('normal',new V.Float32BufferAttribute(N,3));g.setIndex(I);return g};
 const per=Math.floor(LEN/.27/6),SN=per*24,stakes=new V.InstancedMesh(merge(sg,tip),wood,SN),m4=new V.Matrix4(),q4=new V.Quaternion(),eu=new V.Euler(),p3=new V.Vector3(),s3=new V.Vector3();
 {let i=0;for(let a=0;a<per;a++)for(let w=0;w<24;w++){const q=corner(w>>2>3?w%4:w%4,((w>>2)+a/per)/6),x=q[0]+q[2]*.15,z=q[1]+q[3]*.15,r=hash(i);eu.set(q[3]*(.12+r*.1),r*6,-q[2]*(.12+r*.1));const k=.92+r*.2;m4.compose(p3.set(x,H(x,z)+1.1,z),q4.setFromEuler(eu),s3.set(1,k,1));stakes.setMatrixAt(i++,m4)}}
 stakes.castShadow=true;stakes.receiveShadow=true;stakes.frustumCulled=false;G.add(stakes);
 // porte
 const gates=new V.Group();G.add(gates);const bx=(w,h,d,x,y,z,g)=>{const m=new V.Mesh(new V.BoxGeometry(w,h,d),wood);m.position.set(x,y,z);m.castShadow=true;g.add(m)};for(let k=0;k<4;k++){const g=new V.Group();for(const s of [-1,1]){bx(.32,3.7,.32,s*(GATE-.1),1.85,0,g);bx(.26,3.7,.26,s*(GATE-.1),1.85,-1.6,g);bx(.16,.16,1.7,s*(GATE-.1),3.45,-.8,g)}bx(GATE*2+.7,.26,.3,0,3.65,0,g);bx(GATE*2+.7,.2,.24,0,3.65,-1.6,g);bx(GATE*2+.2,.1,1.7,0,3.82,-.8,g);const a=k*PI/2;g.rotation.y=a;const x=Math.sin(a)*L,z=Math.cos(a)*L;g.position.set(x,H(x,z),z);gates.add(g)}
 // tende in pelle
 const hide=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#c6a47a';g.fillRect(0,0,256,256);for(let y=0;y<5;y++)for(let x=0;x<5;x++){g.fillStyle=['#c09c72','#cba981','#c4a077','#cfae87'][(x*3+y*5)%4];g.fillRect(x*51+(y%2)*20-10,y*51,50,50);g.strokeStyle='#8f6f4a';g.setLineDash([5,4]);g.strokeRect(x*51+(y%2)*20-10,y*51,51,51)}for(let i=0;i<500;i++){g.fillStyle=`rgba(60,38,18,${Math.random()*.14})`;g.fillRect(Math.random()*256,Math.random()*256,6,3)}const t=new V.CanvasTexture(c);t.colorSpace=V.SRGBColorSpace;return t})();
 const tentG=(w,d,h0,h1)=>{const P=[],U=[],C=[],q=(a,b,c,e,k=1)=>{for(const [v,u] of [[a,[0,0]],[b,[1,0]],[c,[1,1]],[a,[0,0]],[c,[1,1]],[e,[0,1]]]){P.push(...v);U.push(...u);C.push(k,k,k)}},f=(a,b,c,k=1)=>{for(const [v,u] of [[a,[0,0]],[b,[1,0]],[c,[.5,1]]]){P.push(...v);U.push(...u);C.push(k,k,k)}};
  for(const s of [-1,1]){q([s*w,h0*0,-d*s],[s*w,0,d*s],[s*w,h0,d*s],[s*w,h0,-d*s],.86);q([s*(w+.18),h0-.08,-(d+.1)*s],[s*(w+.18),h0-.08,(d+.1)*s],[0,h1,(d+.1)*s],[0,h1,-(d+.1)*s],1);q([-w*s,0,d*s],[w*s,0,d*s],[w*s,h0,d*s],[-w*s,h0,d*s],.8);f([-w*s,h0,d*s],[w*s,h0,d*s],[0,h1-.04,d*s],.84)}
  f([-w*.34,0,d+.02],[w*.34,0,d+.02],[0,h1*.8,d+.02],.16);const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(P,3));g.setAttribute('uv',new V.Float32BufferAttribute(U,2));g.setAttribute('color',new V.Float32BufferAttribute(C,3));g.computeVertexNormals();return g};
 const tM=new V.MeshStandardMaterial({map:hide,vertexColors:true,roughness:.95,side:V.DoubleSide}),spots=[];
 for(const z of [-26.5,-21,-14.5,-9,17.5,23.5,28])for(let i=0;i<7;i++)for(const s of [-1,1]){const x=s*(5.4+i*3.75);if(sdf(x,z)>-5.6)continue;spots.push([x,z,(z===-21||z===-9||z===23.5)?PI:0])}
 const TN=spots.length,tents=new V.InstancedMesh(tentG(1.45,1.7,.55,1.95),tM,TN);tents.castShadow=tents.receiveShadow=true;tents.frustumCulled=false;G.add(tents);
 const pret=new V.Mesh(tentG(4.2,3.6,1.7,4.1),tM.clone());pret.material.color.set('#f3e3c6');pret.position.set(0,H(0,8.5),8.5);pret.rotation.y=PI;pret.castShadow=true;G.add(pret);const band=new V.MeshStandardMaterial({color:'#8e1d15',roughness:.9,side:V.DoubleSide});for(const s of [-1,1]){const b=new V.Mesh(new V.BoxGeometry(.08,.3,7.5),band);b.position.set(s*4.36,1.62,0);pret.add(b)}
 const side=[-1,1].map(s=>{const m=new V.Mesh(tentG(2.6,2.4,1.1,2.8),tM);m.position.set(s*12,H(s*12,8.5),8.5);m.rotation.y=PI;m.castShadow=true;G.add(m);return m});
 const eagle=X.mkFlag('roma');G.add(eagle);eagle.position.set(-5.8,H(-5.8,4),4);eagle.scale.setScalar(1.25);
 // groma e bandierine
 const groma=new V.Group();{const gold=new V.MeshStandardMaterial({color:'#b98f45',metalness:.9,roughness:.4}),c=(r,h,x,y,z,m,rx=0,rz=0)=>{const q=new V.Mesh(new V.CylinderGeometry(r,r,h,6),m);q.position.set(x,y,z);q.rotation.set(rx,0,rz);q.castShadow=true;groma.add(q)};c(.035,1.9,0,.95,0,wood);c(.03,.5,.22,1.9,0,gold,0,PI/2);c(.022,1.1,.44,1.95,0,gold,0,PI/2);c(.022,1.1,.44,1.95,0,gold,PI/2,0);for(const [x,z] of [[.55,0],[-.55,0],[0,.55],[0,-.55]]){c(.006,1.3,.44+x,1.3,z,gold);const q=new V.Mesh(new V.ConeGeometry(.045,.13,6),gold);q.rotation.x=PI;q.position.set(.44+x,.62,z);groma.add(q)}groma.position.set(0,H(0,0),0);groma.scale.setScalar(1.15)}G.add(groma);
 const FL=[[0,6,1]];for(const d of [10,20,30])FL.push([0,-d,0],[d,0,0],[-d,0,0],[0,d+4,0]);for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])FL.push([x*31.5,z*31.5,0],[x*L,z*GATE*1.3,0],[x*GATE*1.3,z*L,0]);
 const pens=FL.map(([x,z,w],i)=>{const g=new V.Group(),a=new V.Mesh(new V.CylinderGeometry(.03,.03,w?3.4:2.1,5),wood),b=new V.Mesh(new V.PlaneGeometry(w?1.3:.8,w?.9:.5),new V.MeshStandardMaterial({color:w?'#f4efe2':'#b3261a',side:V.DoubleSide,roughness:.9}));a.position.y=w?1.7:1.05;b.position.set(w?.65:.4,w?2.9:1.8,0);a.castShadow=b.castShadow=true;g.add(a,b);g.position.set(x,H(x,z),z);g.t=17+i*.28;G.add(g);return g});
 // fuochi
 const add=(c,o)=>new V.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:V.AdditiveBlending,depthWrite:false,fog:false}),glT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#fff');l.addColorStop(.3,'#888');l.addColorStop(1,'#000');g.fillStyle=l;g.fillRect(0,0,64,64);return new V.CanvasTexture(c)})();
 const FP=[];for(const z of [-17.7,-5,20.5])for(const x of [-22,-12,12,22])FP.push([x,z]);FP.push([-3.6,1.5],[3.6,1.5]);
 const fires=FP.map(([x,z],i)=>{const g=new V.Group(),fl=[];for(const [r,h,c,o] of [[.34,1.05,'#ff6a1e',.85],[.2,.72,'#ffd27a',.9]]){const m=new V.Mesh(new V.ConeGeometry(r,h,7),add(c,o));m.position.y=h/2+.1;g.add(m);fl.push(m)}const gm=add('#ff8a35',.6);gm.map=glT;gm.depthTest=true;const gl=new V.Mesh(new V.PlaneGeometry(13,13),gm);gl.rotation.x=-PI/2;gl.position.y=.12;g.add(gl);for(let k=0;k<3;k++){const l=new V.Mesh(new V.CylinderGeometry(.07,.07,.9,5),wood);l.rotation.set(PI/2,0,k*PI/3);l.rotation.order='YXZ';l.rotation.set(0,k*PI/3,PI/2);l.position.y=.09;g.add(l)}g.position.set(x,H(x,z),z);G.add(g);return {g,fl,gm,i}});
 const lamps=[[-17,-12],[17,-12],[0,3]].map(([x,z])=>{const l=new V.PointLight('#ff8f3f',0,34,1.4);l.position.set(x,H(x,z)+2.6,z);G.add(l);return l});
 // ---------- uomini ----------
 const A=[],P=3.5;const mk=(o,x,z,rot)=>{const a={...o,k:[{t:-1,x,z,d:0,act:'idle',rot}],r:hash(A.length+3)};A.push(a);return a};
 const last=a=>a.k[a.k.length-1],wait=(a,t,act,rot)=>{const l=last(a);if(t<=l.t){l.act=act;if(rot!==undefined)l.rot=rot;return}l.act=act;if(rot!==undefined)l.rot=rot;a.k.push({t,x:l.x,z:l.z,d:l.d,act:'idle',rot:rot??l.rot})},go=(a,x,z,v=P)=>{const l=last(a),D=Math.hypot(x-l.x,z-l.z);if(D<.05)return;const rot=Math.atan2(x-l.x,z-l.z);l.act='walk';l.rot=rot;a.k.push({t:l.t+D/v,x,z,d:l.d+D,act:'idle',rot})};
 const col=(i,n,x0)=>[x0+(i%n-(n-1)/2)*1.25,60+(i/n|0)*1.75];
 // scavatori: 120 legionari
 const W=[];for(let i=0;i<120;i++){const [x,z]=col((i/3|0),4,[-17,0,17][i%3]);W.push(mk({g:'w',look:i%3===1?'principi':'astati'},x,z,PI))}
 // posti di lavoro lungo il perimetro, assegnati per vicinanza angolare all'arrivo
 const slots=[];for(let i=0;i<120;i++){const k=i%4,u=((i/4|0)+.5)/30,q=corner(k,u);slots.push(q)}
 const ang=(x,z)=>Math.atan2(x,z);const ws=[...W].sort((a,b)=>ang(a.k[0].x*3,a.k[0].z-42)-ang(b.k[0].x*3,b.k[0].z-42)),so=[...slots].sort((a,b)=>ang(a[0],a[1]-8)-ang(b[0],b[1]-8));
 ws.forEach((a,i)=>{const q=so[i],o=2.7+hash(i)*2.6,out=Math.atan2(q[2],q[3]);go(a,a.k[0].x*.9,40+hash(i+9)*6);wait(a,18+hash(i)*2,'idle');go(a,q[0]+q[2]*o,q[1]+q[3]*o,4.3);wait(a,43,'dig',out+(hash(i+5)-.5)*1.6);
  go(a,q[0]-q[2]*.75,q[1]-q[3]*.75,2);wait(a,55.5+hash(i)*1.5,'ham',out);a.sl=q});
 // tende: due o tre uomini ciascuna
 const tw=[...W],taken=new Set();spots.forEach((s,i)=>{s.t=57.5+Math.abs(s[1]+2)*.12+hash(i)*2.6;s.off=89+hash(i+40)*3.2;s.who=[]});
 const jobs=[];for(let r=0;jobs.length<W.length;r++)for(let i=0;i<TN&&jobs.length<W.length;i++)jobs.push([i,r]);
 for(const [ti,r] of jobs){const s=spots[ti];let b=null,bd=1e9;for(const a of tw){if(taken.has(a))continue;const l=last(a),d=Math.hypot(l.x-s[0],l.z-s[1]);if(d<bd){bd=d;b=a}}taken.add(b);const dx=[-1.95,1.95,0][r%3],dz=r%3===2?-2.2*Math.cos(s[2]):0;go(b,s[0]+dx,s[1]+dz,4.4);wait(b,Math.max(last(b).t,s.t+3.4),'ham',Math.atan2(-dx,-dz||.001));b.tent=s;s.who.push(b)}
 // sera: al fuoco, sul vallo o in tenda
 const seat=FP.map(()=>0);W.forEach((a,i)=>{const l=last(a);let f=-1,bd=13;FP.forEach((p,k)=>{const d=Math.hypot(p[0]-l.x,p[1]-l.z);if(seat[k]<7&&d<bd){bd=d;f=k}});if(f>=0){const h=seat[f]++*.9+f,x=FP[f][0]+Math.sin(h)*1.75,z=FP[f][1]+Math.cos(h)*1.75;go(a,x,z,2.2);wait(a,86.5,'sit',h+PI);go(a,l.x,l.z,2.6)}else{wait(a,72+hash(i)*3,'idle');wait(a,86.8,'hide')}wait(a,a.tent.off+2.2,'ham',Math.atan2(a.tent[0]-last(a).x,a.tent[1]-last(a).z))});
 // copertura schierata davanti
 const S=[];for(let i=0;i<72;i++){const b=i/24|0,c=i%24,x0=[-17,0,17][b];const [x,z]=[x0+(c%4-1.5)*1.25,51.5-(c/4|0)*1.75+0];const a=mk({g:'s',look:'triari'},x,z,PI);go(a,x0*1.6+(c%4-1.5)*1.1,-20+(c/4|0)*1.6,4.6);const fx=(b-1)*24+(c%8-3.5)*1.2,fz=-58+(c/8|0)*1.5;go(a,fx,fz,4.4);wait(a,56+b*1.3+(c/8|0)*.5,'guard',PI);S.push(a);
  go(a,((c%5)-2)*1.05,-46,3.6);go(a,((c%5)-2)*1.05,-31,3.6);
  if(i%2===0){const n=i/2,k=n%4,u=.06+.88*(((n/4|0)+.5)/9),q=corner(k,u);const g=[[0,L-6],[L-6,0],[0,-(L-6)],[-(L-6),0]];let p=g[2];go(a,(c%5-2)*.5,-(L-4.2),3.6);
    // cammino dell'intervallo fino al proprio posto sul terrapieno
    const tgt=corner(k,u),th=Math.atan2(tgt[0],tgt[1]);let c0=PI,st=((th-PI)%(2*PI)+3*PI)%(2*PI)-PI,ns=Math.max(1,Math.ceil(Math.abs(st)/.35));for(let j=1;j<=ns;j++){const h=c0+st*j/ns;let r=20;while(sdf(Math.sin(h)*r,Math.cos(h)*r)<-4.1)r+=.4;go(a,Math.sin(h)*r,Math.cos(h)*r,4.2)}
    go(a,q[0]-q[2]*1.3,q[1]-q[3]*1.3,2.4);const t0=last(a).t,ex=-q[3],ez=q[2];if(n%3===0){let d=1;for(let w=0;w<7&&last(a).t<84;w++){const l=last(a),nx=l.x+ex*4.5*d,nz=l.z+ez*4.5*d;if(sdf(nx,nz)>-.5||inGate(nx,nz)||sdf(nx,nz)<-2.4){d=-d;wait(a,l.t+1.5,'guard',Math.atan2(q[2],q[3]));continue}go(a,nx,nz,1.3);wait(a,last(a).t+1.6,'guard',Math.atan2(q[2],q[3]));d=-d}}wait(a,90,'guard',Math.atan2(q[2],q[3]));const l=last(a);go(a,l.x-q[2]*2.6,l.z-q[3]*2.6,2.6)}
  else{go(a,((i%10)-4.5)*1.2+(i%4<2?-13:13),-1+(i%3)*1.1,3.6);wait(a,74+hash(i)*2,'idle',PI);wait(a,87,'hide');wait(a,92,'guard',PI)}}
 // cavalieri in ricognizione e comandante
 const CV=[];for(let i=0;i<22;i++){const s=i%2?-1:1,q=i>>1,a=mk({g:'c',look:'equiti',cav:1},s*(30+q%3*2.6),42+(q/3|0)*3.6,PI);let h=s*.62;const r=54+q%3*2.6+(q/3|0)*1.2;wait(a,(q/3|0)*.55,'idle');for(let j=0;j<9;j++){h+=s*.42;go(a,Math.min(X.lim,Math.sin(h)*r),Math.cos(h)*r,8.2)}wait(a,60+q*.4,'idle',Math.atan2(last(a).x,last(a).z));CV.push(a);go(a,s*(L+9),s*(q%3-1)*1.7,7);go(a,s*(L-3),s*(q%3-1)*1.7,5);go(a,s*(17+(q%4)*2.6),1.6-(q/4|0)*2.2,4);wait(a,92,'idle',PI)}
 const GN=[];for(let i=0;i<7;i++){const a=mk({g:'g',look:'scipione',cav:1},(i%3-1)*2.4,44+(i/3|0)*3.4+(i?2:0),PI);wait(a,6,'idle');go(a,(i%3-1)*2.6+(i?0:0),12+(i/3|0)*3.2+(i?1.5:0),4.4);wait(a,55,'idle',PI);go(a,(i%3-1)*2.6-7.5,-.5+(i/3|0)*2.2,3);wait(a,92,'idle',PI);GN.push(a)}
 // agrimensori
 for(let i=0;i<5;i++){const a=mk({g:'w',look:'genio'},(i-2)*3,30+hash(i)*3,PI);const pts=[[1.6,.9],[8,-1.5],[-8,1.5],[1.5,-12],[-1.5,14]][i];go(a,pts[0],pts[1],3.6);wait(a,17,'idle',Math.atan2(-pts[0],-pts[1]));if(i){for(let j=1;j<4;j++){go(a,pts[0]+Math.sign(i<3?pts[0]:0)*j*5.5,pts[1]+(i<3?0:Math.sign(pts[1])*j*5),4);wait(a,last(a).t+1.6,'ham')}}wait(a,57,'idle');const s=[[2,3],[-2,3],[5,3.4],[-5,3.4],[0,2.6]][i];go(a,s[0],s[1],3);wait(a,64,'ham',0);wait(a,84,'hide');wait(a,87,'idle');wait(a,91,'ham',0);W.push(a);a.tent=[s[0],s[1],0]}
 const MU=[];for(let i=0;i<16;i++){const a=mk({g:'m',mule:1},(i%4-1.5)*2.2+(i<8?-7:7),66+(i%8>3?3.4:0),PI);wait(a,48,'idle');go(a,(i%2?1:-1)*1.7,46+(i>>1)*.2,3);wait(a,56+(i>>1)*.9,'idle',PI);go(a,(i%2?1:-1)*1.7,16,3);go(a,(i%2?1:-1)*(16+(i>>1)*1.9),14,2.6);wait(a,95,'idle',i%2?-PI/2:PI/2);MU.push(a)}
 // partenza: dal più vicino alla porta pretoria, in ordine di marcia
 {const lane=k=>(k-2)*1.15,V0=3.7,plan=(l,t0,n,sp)=>{const c=l.map(a=>{const q=last(a);return {a,q}});c.sort((u,v)=>(Math.abs(u.q.x)+u.q.z)-(Math.abs(v.q.x)+v.q.z));c.forEach(({a,q},i)=>{const r=i/n|0,k=i%n,x=n===5?lane(k):n===3?(k-1)*2.1:(k-.5)*2.6,z1=Math.min(q.z,30),tg=t0+r*sp/V0,d2=(z1+44)/V0,d1=Math.hypot(q.x-x,q.z-z1)/V0;const st=Math.max(last(a).t,tg-d2-d1);wait(a,st,a.cav||a.mule?'idle':'guard',PI);go(a,x,z1,V0);go(a,x,-44,V0);go(a,x*1.7,-60,V0);go(a,x*1.7,-150,V0)})};
  plan(CV,101,3,3.4);plan(GN,107,3,3.4);plan([...W,...S],110,5,1.45);plan(MU,124,2,3.2)}
 const at=(a,t)=>{const k=a.k;let i=a.i||0;if(k[i].t>t)i=0;while(i<k.length-1&&k[i+1].t<=t)i++;a.i=i;const p=k[i],n=k[i+1];if(!n||p.act!=='walk')return {x:p.x,z:p.z,d:p.d,act:p.act==='walk'?'idle':p.act,rot:p.rot??0,v:0};const f=clamp((t-p.t)/(n.t-p.t||1),0,1);return {x:p.x+(n.x-p.x)*f,z:p.z+(n.z-p.z)*f,d:p.d+(n.d-p.d)*f,act:'walk',rot:p.rot,v:(n.d-p.d)/(n.t-p.t)}};
 const night=t=>ss(66,73,t)*(1-ss(82,89,t)),dusk=t=>ss(61,69,t)*(1-ss(70,76,t))+ss(80,85,t)*(1-ss(87,94,t));
 let dT=-1;function draw(t,cam,hd,dt,T){const n=night(t);pD.value=clamp((t-28)/14,0,1);X.campU.value=pD.value>0?1:0;ditch.visible=agger.visible=pD.value>0;stakes.count=Math.floor(clamp((t-44)/10.5,0,1)*SN);gates.visible=t>50;
  groma.visible=t>14&&t<56;for(const p of pens){p.visible=t>p.t&&t<58;p.children[1].rotation.y=Math.sin(T*3+p.t*5)*.25}
  const tu=ss(56,59.5,t)*(1-ss(87.4,89.2,t));pret.visible=tu>.01;pret.scale.set(.5+.5*tu,Math.max(.02,tu),1);side.forEach((m,i)=>{const u=ss(58+i,61+i,t)*(1-ss(88+i*.5,90+i*.5,t));m.visible=u>.01;m.scale.set(.5+.5*u,Math.max(.02,u),1)});eagle.visible=t>59&&t<92;eagle.rotation.y=PI+Math.sin(T)*.05;
  if(Math.abs(t-dT)>.001){dT=t;for(let i=0;i<TN;i++){const s=spots[i],u=ss(s.t,s.t+3,t)*(1-ss(s.off,s.off+2,t));eu.set(0,s[2],0);m4.compose(p3.set(s[0],H(s[0],s[1])-(u<.02?5:0),s[1]),q4.setFromEuler(eu),s3.set(.75+.25*u,Math.max(.02,u),1));tents.setMatrixAt(i,m4)}tents.instanceMatrix.needsUpdate=true}
  const on=ss(66,69,t)*(1-ss(85,89,t));for(const f of fires){f.g.visible=on>.01;const w=.85+.2*Math.sin(T*11+f.i*3)+.12*Math.sin(T*17+f.i);f.fl[0].scale.set(1,w*on,1);f.fl[1].scale.set(1,(2-w)*on*.95,1);f.gm.opacity=on*(.16+.5*n)*w}lamps.forEach((l,i)=>l.intensity=on*(8+46*n)*(1+.12*Math.sin(T*9+i*2)));
  const c=cam.position;let mv=0;for(const a of A){const s=at(a,t);if(s.act==='hide')continue;const h=Math.hypot(s.x-c.x,s.z-c.z,1.5);if(h>250)continue;const lv=h<hd?'hi':'lo',w=s.act==='walk',y=H(s.x,s.z)+top(s.x,s.z),g=clamp(s.v/3,0,1.2);if(w)mv++;
   if(a.mule){put(POOL.cavalloN[lv],s.x,y,s.z,s.rot,(s.d*1.7)%6.283,w?.55:0,0,0,a.r,0,0,0);if(t<60||t>93)put(POOL.soma[lv],s.x,y,s.z,s.rot,0,0,0,0,a.r,0,0,0);continue}
   if(a.cav){const m=clamp(s.v/6,0,1);put(POOL.cavallo[lv],s.x,y,s.z,s.rot,(s.d*1.05)%6.283,m,0,0,a.r,0,0,0);put(POOL[a.look][lv],s.x,y+.52+Math.abs(Math.sin(s.d*1.05))*.1*m,s.z,s.rot,0,0,0,0,a.r,3,0,0);continue}
   const civ=a.g==='w'&&t>19&&t<93,look=civ?'genio':a.look,sp=a.look==='triari'?1:0;let atk=0,st=0,yy=y,rot=s.rot;if(s.act==='dig')atk=((t*.62+a.r*3)%1);else if(s.act==='ham')atk=((t*.95+a.r*3)%1);else if(s.act==='sit'){st=3;yy=y-.42}else if(s.act==='guard')st=civ?0:.6;
   put(POOL[look][lv],s.x,yy,s.z,rot,w?(s.d*2.15)%6.283:0,w?g:0,atk,0,a.r,st,0,civ?0:sp?1:(w&&!sp?0:0));
   if(dt&&Math.random()<dt*(s.act==='dig'?.22:w&&n<.5?.12:0))X.dust(s.x,s.z,s.act==='dig'?.7:.8,.2,.4)}
  return mv}
 return {G,draw,night,dusk,STAGES,END,A,show(v){G.visible=v;if(!v)X.campU.value=0}}}
window.CASTRA={create,STAGES,END,sdfGLSL:`float cs(vec2 p){vec2 q=abs(p)-${(L-RR).toFixed(1)};return length(max(q,0.))+min(max(q.x,q.y),0.)-${RR.toFixed(1)};}`,GATE};
})();
