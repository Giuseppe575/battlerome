// Modelli procedurali: atlante di texture, soldati, cavalli, elefanti e shader di animazione.
(function(){
const V=THREE,PI=Math.PI;
// ---------- atlante ----------
const A=1024,REG={grain:[0,768,256,256],lor:[256,768,256,256],mail:[512,768,256,256],skin:[768,768,256,256],scut:[0,0,360,512],ra:[384,0,256,256],rb:[640,0,256,256],rc:[384,256,256,256],wood:[640,256,256,256],face:[384,512,256,240],cloth:[0,512,256,240],feath:[640,512,256,240],horse:[256,512,120,240]};
function atlas(){
 const c=document.createElement('canvas');c.width=c.height=A;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,A,A);
 const R=(k,f)=>{const r=REG[k];g.save();g.beginPath();g.rect(...r);g.clip();g.translate(r[0],r[1]);f(r[2],r[3]);g.restore()};
 const speck=(w,h,n,a,s=3)=>{for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(0,0,0,${Math.random()*a})`:`rgba(255,255,255,${Math.random()*a})`;const q=Math.random()*s+1;g.fillRect(Math.random()*w,Math.random()*h,q,q*(1+Math.random()*2))}};
 const dirt=(w,h,a=.5)=>{const l=g.createLinearGradient(0,h*.55,0,h);l.addColorStop(0,'rgba(120,92,58,0)');l.addColorStop(1,`rgba(120,92,58,${a})`);g.fillStyle=l;g.fillRect(0,0,w,h);speck(w,h,500,.16)};
 R('grain',(w,h)=>{g.fillStyle='#e9e6e0';g.fillRect(0,0,w,h);speck(w,h,2600,.16)});
 R('cloth',(w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);for(let i=0;i<30;i++){const x=i/30*w,l=g.createLinearGradient(x,0,x+w/30,0);l.addColorStop(0,'rgba(0,0,0,.42)');l.addColorStop(.5,'rgba(255,255,255,.4)');l.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=l;g.fillRect(x,0,w/30+1,h)}speck(w,h,900,.14)});
 R('lor',(w,h)=>{g.fillStyle='#ccc';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const y=i*h/8,l=g.createLinearGradient(0,y,0,y+h/8);l.addColorStop(0,'#f6f3ea');l.addColorStop(.55,'#a9a59b');l.addColorStop(.88,'#6d6960');l.addColorStop(1,'#1d1b18');g.fillStyle=l;g.fillRect(0,y,w,h/8);g.fillStyle='#b08a3c';for(let k=0;k<8;k++){g.beginPath();g.arc(k*w/8+16,y+h/16,3.6,0,7);g.fill()}}g.fillStyle='rgba(20,14,8,.55)';g.fillRect(w/4-2,0,4,h);speck(w,h,900,.2)});
 R('mail',(w,h)=>{g.fillStyle='#8f8b82';g.fillRect(0,0,w,h);for(let y=0;y<24;y++)for(let x=0;x<24;x++){const px=(x+(y%2)*.5)*w/24,py=y*h/24;g.fillStyle='#3a3733';g.beginPath();g.arc(px,py+6,6,0,7);g.fill();g.strokeStyle='#dcd6c6';g.lineWidth=2;g.beginPath();g.arc(px,py+4,4.6,.2,PI-.2);g.stroke()}});
 R('skin',(w,h)=>{g.fillStyle='#c9c4bd';g.fillRect(0,0,w,h);g.lineWidth=1.3;for(let i=0;i<340;i++){g.strokeStyle=`rgba(20,16,12,${.15+Math.random()*.35})`;let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=Math.random()*16-8+(i%2?6:0);y+=Math.random()*16-8+(i%2?0:6);g.lineTo(x,y)}g.stroke()}speck(w,h,1600,.18)});
 R('horse',(w,h)=>{g.fillStyle='#eee';g.fillRect(0,0,w,h);speck(w,h,700,.1,2)});
 R('wood',(w,h)=>{g.fillStyle='#c9bda8';g.fillRect(0,0,w,h);for(let i=0;i<6;i++){g.fillStyle=`rgba(60,38,18,${.1+Math.random()*.3})`;g.fillRect(i*w/6,0,w/6,h);g.fillStyle='#1c120a';g.fillRect(i*w/6-2,0,4,h)}g.strokeStyle='rgba(40,24,10,.3)';for(let i=0;i<90;i++){const x=Math.random()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+6,h/3,x-6,h*.6,x+3,h);g.stroke()}g.fillStyle='#6e675c';g.fillRect(0,18,w,16);g.fillRect(0,h-34,w,16);g.fillStyle='#d8cfba';for(let i=0;i<12;i++){g.beginPath();g.arc(i*w/12+10,26,4,0,7);g.arc(i*w/12+10,h-26,4,0,7);g.fill()}});
 R('feath',(w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){g.strokeStyle=Math.random()<.5?'rgba(0,0,0,.35)':'rgba(255,255,255,.4)';g.lineWidth=1+Math.random()*2;const x=Math.random()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+Math.random()*12-6,h);g.stroke()}});
 R('face',(w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#c48f66');s.addColorStop(1,'#a87049');g.fillStyle=s;g.fillRect(0,0,w,h);const cx=w*.25; // il volto guarda verso +z
  g.fillStyle='rgba(58,34,20,.26)';g.beginPath();g.ellipse(cx,h*.8,30,30,0,0,PI*2);g.fill();g.fillStyle='#b57b53';g.beginPath();g.ellipse(cx,h*.66,19,15,0,0,7);g.fill();
  for(const d of [-1,1]){g.fillStyle='rgba(50,26,14,.55)';g.beginPath();g.ellipse(cx+d*12,h*.555,9,6,0,0,7);g.fill();g.fillStyle='#efe6d8';g.beginPath();g.ellipse(cx+d*12,h*.56,5.5,3,0,0,7);g.fill();g.fillStyle='#20140c';g.beginPath();g.arc(cx+d*12,h*.56,2.6,0,7);g.fill();g.fillStyle='#352015';g.fillRect(cx+d*12-8,h*.505,16,4)}
  g.fillStyle='#6b3a28';g.fillRect(cx-7,h*.745,14,3);g.fillStyle='rgba(80,44,26,.5)';g.fillRect(cx-2,h*.57,4,22);speck(w,h,300,.1)});
 // scudo romano: ali, fulmini, umbone
 R('scut',(w,h)=>{const l=g.createLinearGradient(0,0,w,h);l.addColorStop(0,'#b03420');l.addColorStop(.6,'#96220f');l.addColorStop(1,'#7c1b0d');g.fillStyle=l;g.fillRect(0,0,w,h);const au='#e2a63c';g.strokeStyle='#b98f45';g.lineWidth=20;g.strokeRect(6,6,w-12,h-12);
  g.save();g.translate(w/2,h/2);for(const sx of [-1,1])for(const sy of [-1,1]){g.save();g.scale(sx,sy);g.fillStyle=au;for(let k=0;k<7;k++){const a=.14+k*.2;g.save();g.translate(44+k*3,30);g.rotate(-a+.55);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(54+k*5,30,96-k*3,150+Math.sin(k)*22-k*7);g.quadraticCurveTo(38,86,0,14);g.fill();g.restore()}
   g.lineWidth=9;g.strokeStyle=au;g.beginPath();g.moveTo(12,52);g.lineTo(34,96);g.lineTo(14,116);g.lineTo(36,168);g.lineTo(24,206);g.stroke();g.beginPath();g.moveTo(12,214);g.lineTo(26,176);g.lineTo(42,204);g.fill();g.restore()}
  g.fillStyle=au;g.fillRect(-5,-215,10,430);g.fillStyle='#8f6a2c';g.fillRect(-62,-44,124,88);g.fillStyle='#d9d2c2';g.beginPath();g.arc(0,0,38,0,7);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(6,8,30,0,7);g.fill();g.restore();dirt(w,h,.6);g.strokeStyle='rgba(30,10,4,.5)';g.lineWidth=2;for(let i=0;i<26;i++){const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*70-35,y+Math.random()*70-35);g.stroke()}});
 const round=(k,bg,fg,f)=>R(k,(w,h)=>{g.fillStyle='#6b4c22';g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.fillStyle=bg;g.beginPath();g.arc(0,0,114,0,7);g.fill();g.fillStyle=g.strokeStyle=fg;f();g.fillStyle='#c79a4a';g.beginPath();g.arc(0,0,24,0,7);g.fill();g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(4,5,17,0,7);g.fill();g.lineWidth=9;g.strokeStyle='#c79a4a';g.beginPath();g.arc(0,0,117,0,7);g.stroke();for(let i=0;i<20;i++){g.fillStyle='#ecd9a6';g.beginPath();g.arc(Math.cos(i*.314)*117,Math.sin(i*.314)*117,4,0,7);g.fill()}g.translate(-w/2,-h/2);speck(w,h,900,.24);g.fillStyle='rgba(120,92,58,.2)';g.fillRect(0,0,w,h)});
 round('ra','#6e2415','#c9963f',()=>{for(let i=0;i<8;i++){g.save();g.rotate(i*PI/4);g.beginPath();g.moveTo(-9,-28);g.lineTo(0,-104);g.lineTo(9,-28);g.fill();g.restore()}g.lineWidth=5;g.beginPath();g.arc(0,0,72,0,7);g.stroke()});
 round('rb','#23231f','#d09c2c',()=>{g.lineWidth=17;for(let i=0;i<4;i++){g.save();g.rotate(i*PI/2+PI/4);g.beginPath();g.moveTo(0,-20);g.lineTo(0,-108);g.stroke();g.beginPath();g.arc(0,-112,42,.6,PI-.6);g.stroke();g.restore()}});
 round('rc','#e4dcc6','#5b2050',()=>{g.beginPath();g.moveTo(-44,84);g.lineTo(44,84);g.lineTo(0,-10);g.fill();g.fillRect(-52,-18,104,11);g.beginPath();g.arc(0,-52,26,0,7);g.fill();g.fillRect(-52,-34,10,18);g.fillRect(42,-34,10,18)});
 const t=new V.CanvasTexture(c);t.colorSpace=V.SRGBColorSpace;t.anisotropy=4;return t}

// ---------- costruttore di geometrie ----------
class Build{constructor(){this.p=[];this.n=[];this.uv=[];this.c=[];this.m=[];this.pt=[];this.pv=[];this.ix=[]}
 add(geo,o={}){const {c='#fff',m=0,r=.85,part=0,reg='grain',pos=[0,0,0],rot=[0,0,0],s=[1,1,1],rep=1,pv=[0,0,0,0],fn}=o;const M=new V.Matrix4().compose(new V.Vector3(...pos),new V.Quaternion().setFromEuler(new V.Euler(...rot)),new V.Vector3(...s));
  const N=new V.Matrix3().getNormalMatrix(M),P=geo.attributes.position,Q=geo.attributes.normal,U=geo.attributes.uv,b=this.p.length/3,col=new V.Color(c),R=REG[reg],e=4,v=new V.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(fn)fn(v);this.p.push(v.x,v.y,v.z);const y=v.y;v.fromBufferAttribute(Q,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);
   let uu=U.getX(i)*rep,vv=U.getY(i);if(rep!==1)uu=Math.abs((uu%2+2)%2-1);this.uv.push((R[0]+e+uu*(R[2]-2*e))/A,1-(R[1]+R[3]-e-vv*(R[3]-2*e))/A);
   this.c.push(col.r,col.g,col.b);this.m.push(m,r);this.pt.push(part);this.pv.push(...pv)}
  const I=geo.index;if(I)for(let i=0;i<I.count;i++)this.ix.push(b+I.getX(i));else for(let i=0;i<P.count;i++)this.ix.push(b+i);geo.dispose();return this}
 plain(){const g=new V.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new V.Float32BufferAttribute(a,n));f('position',this.p,3);f('normal',this.n,3);f('uv',this.uv,2);f('color',this.c,3);g.setIndex(this.ix);return g}
 done(max){const g=new V.InstancedBufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new V.Float32BufferAttribute(a,n));f('position',this.p,3);f('normal',this.n,3);f('uv',this.uv,2);f('color',this.c,3);f('aMR',this.m,2);f('aPart',this.pt,1);f('aPv',this.pv,4);g.setIndex(this.ix);
  for(const k of ['iA','iB','iC']){const a=new V.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(V.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;return g}}
const cyl=(a,b,h,s=8,o=false,t0=0,tl=PI*2,hs=1)=>new V.CylinderGeometry(a,b,h,s,hs,o,t0,tl),sph=(r,w=10,h=8,...k)=>new V.SphereGeometry(r,w,h,...k),box=(x,y,z)=>new V.BoxGeometry(x,y,z);

// parti: 0 corpo 1/2 gamba sx 3/4 gamba dx 5/6 braccio dx 7 gladio 8 asta 9/10 braccio sx 11 scudo 12 testa 13 mantello 14 arco
function soldier(o,hi){
 const B=new Build(),S=hi?9:5,sk='#b57d55',{cloth='#7c1a14',body='lor',bodyC='#c9c4b8',metal=.85,helm='rom',crest,shield='scut',greave,cape,weapon='both',seat,lin}=o;
 for(const [x,a,b] of [[.1,1,2],[-.1,3,4]]){
  B.add(cyl(.088,.066,.44,S),{part:a,c:lin||sk,pos:[x,.71,0]});B.add(cyl(.064,.043,.44,S),{part:b,c:greave||sk,m:greave?.8:0,r:greave?.4:.8,pos:[x,.29,0]});B.add(box(.095,.075,.25),{part:b,c:'#3b2414',pos:[x,.045,.05]});
  if(hi)for(const y of [.14,.22,.3])B.add(cyl(.056,.054,.018,8,true),{part:b,c:'#3b2414',pos:[x,y,0]})}
 B.add(cyl(.185,.27,.4,hi?14:6,true),{c:cloth,reg:'cloth',pos:[0,.78,0],s:[1,1,.82]});
 if(hi&&body!=='cloth')B.add(cyl(.195,.262,.27,14,true),{c:o.pter||'#6a4326',reg:'cloth',pos:[0,.84,0],s:[1,1,.84]});
 const bm=body==='cloth'||body==='lino'?0:metal;
 B.add(cyl(.232,.188,.4,hi?14:7),{c:bodyC,reg:body==='lino'?'grain':body,rep:2,m:bm,r:body==='lor'?.36:.5,pos:[0,1.16,0],s:[1,1,.72]});
 B.add(sph(.232,hi?12:7,hi?5:3,0,PI*2,0,PI/2),{c:bodyC,reg:body==='lino'?'grain':body,m:bm,r:.4,pos:[0,1.355,0],s:[1,.55,.72]});
 if(hi){B.add(cyl(.2,.196,.06,14,true),{c:'#4a2c14',pos:[0,.975,0],s:[1,1,.76]});B.add(box(.07,.06,.03),{c:'#d3a045',m:1,r:.3,pos:[0,.975,.155]});if(o.gold){B.add(sph(.05,8,6),{c:'#d9a94a',m:1,r:.3,pos:[0,1.25,.16],s:[1.6,1,.4]});for(const x of [-.12,.12])B.add(sph(.032,8,6),{c:'#d9a94a',m:1,r:.3,pos:[x,1.35,.13],s:[1,1,.5]})}}
 // braccia
 for(const [x,a,b] of [[-.27,5,6],[.27,9,10]]){B.add(cyl(.058,.05,.29,S),{part:a,c:sk,pos:[x,1.27,0]});B.add(sph(bm?.092:.076,hi?10:6,hi?7:4),{part:a,c:body==='cloth'?cloth:bodyC,reg:body==='lino'||body==='cloth'?'grain':'lor',m:bm,r:bm?.4:.9,pos:[x*.98,1.385,0],s:[.95,1.2,1.05]});if(!bm)B.add(cyl(.07,.082,.16,S,true),{part:a,c:body==='cloth'?cloth:bodyC,r:.9,pos:[x,1.3,0]});
  B.add(cyl(.048,.036,.26,S),{part:b,c:sk,pos:[x,1.0,0]});if(hi){B.add(sph(.045,7,6),{part:b,c:sk,pos:[x,.85,.01]});B.add(cyl(.051,.042,.14,8,true),{part:b,c:'#4a2c16',pos:[x,.97,0]})}}
 // armi
 if(weapon==='both'||weapon==='sword'){B.add(box(.05,.012,.52),{part:7,c:'#dfe2e4',m:1,r:.22,pos:[-.27,.85,.36]});B.add(box(.11,.045,.035),{part:7,c:'#7b5a2c',pos:[-.27,.85,.085]});B.add(sph(.03,6,5),{part:7,c:'#c79a4a',m:.8,r:.4,pos:[-.27,.85,-.07]})}
 if(weapon==='both'||weapon==='spear'){const L=o.long||2.0;B.add(cyl(.015,.017,L,5),{part:8,c:'#6d4a29',rot:[PI/2,0,0],pos:[-.27,.85,.12]});B.add(new V.ConeGeometry(.034,.26,5),{part:8,c:'#d7dadc',m:1,r:.25,rot:[PI/2,0,0],pos:[-.27,.85,.12+L/2+.1],s:[1,1,.5]})}
 if(weapon==='dolabra'){B.add(cyl(.019,.021,.95,6),{part:7,c:'#7a5330',rot:[PI/2,0,0],pos:[-.27,.85,.3]});B.add(box(.035,.4,.06),{part:7,c:'#8b8780',m:.9,r:.45,pos:[-.27,.83,.74],rot:[.12,0,0]});B.add(box(.09,.05,.11),{part:7,c:'#8b8780',m:.9,r:.45,pos:[-.27,.98,.74]})}
 if(weapon==='bow'){B.add(new V.TorusGeometry(.55,.016,5,hi?14:7,2.2),{part:14,c:'#5a3518',rot:[0,PI/2,0],pos:[.27,.85,-.32],fn:null})}
 // testa
 B.add(cyl(.055,.07,.12,S),{part:12,c:sk,pos:[0,1.49,0]});B.add(sph(.108,hi?14:7,hi?11:5),{part:12,reg:'face',pos:[0,1.63,0],s:[.9,1.14,1],rot:[0,0,0]});
 const H={part:12};
 if(helm==='rom'||helm==='gen'){const c=helm==='gen'?'#e2d3a6':'#c8c2b2',h={...H,c,m:1,r:.3};B.add(sph(.128,hi?16:8,hi?8:4,0,PI*2,0,PI*.52),{...h,pos:[0,1.665,-.005],s:[.94,1.08,1.05]});
  if(hi){B.add(new V.TorusGeometry(.122,.017,6,18),{...H,c:'#c08f3b',m:1,r:.35,rot:[PI/2,0,0],pos:[0,1.665,0],s:[.96,1.05,1.4]});B.add(cyl(.13,.2,.05,12,true,PI*.62,PI*.76),{...h,pos:[0,1.565,-.02]});for(const x of [-1,1])B.add(box(.018,.14,.09),{...h,pos:[x*.097,1.585,.045],rot:[0,x*-.35,0]});B.add(box(.2,.014,.055),{...h,pos:[0,1.7,.132],rot:[.35,0,0]})}
  if(crest){const t=o.across?0:PI/2;B.add(new V.TorusGeometry(.17,.052,5,hi?14:7,PI*(o.across?1:1.02)),{...H,c:crest,reg:'feath',rep:3,r:1,rot:[0,t,0],pos:[0,1.69,-.02],s:[1,1.06,.5]});B.add(cyl(.013,.013,.09,5),{...H,c:'#c08f3b',m:1,r:.4,pos:[0,1.82,0]})}
  if(o.feather)for(const x of [-.03,0,.03])B.add(new V.ConeGeometry(.02,.34,4),{...H,c:o.feather,reg:'feath',r:1,pos:[x,1.94,0],rot:[0,0,-x*5]})}
 else if(helm==='pun'){const h={...H,c:o.helmC||'#c0924a',m:1,r:.34};B.add(new V.SphereGeometry(.13,hi?14:7,hi?7:4,0,PI*2,0,PI*.52),{...h,pos:[0,1.66,0],s:[.95,1.05,1.02]});B.add(new V.ConeGeometry(.075,.2,hi?12:6),{...h,pos:[0,1.85,0]});if(hi){B.add(cyl(.135,.168,.035,14,true),{...h,pos:[0,1.65,0]});for(const x of [-1,1])B.add(box(.018,.13,.08),{...h,pos:[x*.1,1.585,.04]})}if(crest)B.add(new V.TorusGeometry(.18,.042,5,hi?12:7,PI),{...H,c:crest,reg:'feath',rep:3,r:1,rot:[0,PI/2,0],pos:[0,1.71,-.02],s:[1,1.2,.5]})}
 else if(helm==='wolf'){B.add(sph(.135,hi?12:7,6,0,PI*2,0,PI*.55),{...H,c:'#6b5a48',reg:'feath',r:1,pos:[0,1.66,-.01],s:[1,1.05,1.15]});if(hi)for(const x of [-.07,.07])B.add(new V.ConeGeometry(.03,.09,5),{...H,c:'#5a4a3a',pos:[x,1.82,0]});B.add(cyl(.1,.2,.42,8,true,PI*.62,PI*.76),{part:13,c:'#5f4f3e',reg:'feath',pos:[0,1.36,-.03]})}
 else{B.add(sph(.122,hi?12:7,6,0,PI*2,0,PI*.5),{...H,c:'#20150e',reg:'feath',r:1,pos:[0,1.665,-.012],s:[.95,1.08,1.05]});if(hi)B.add(new V.TorusGeometry(.116,.014,5,14),{...H,c:o.band||'#8d7a55',rot:[PI/2,0,0],pos:[0,1.67,0]})}
 if(cape)B.add(cyl(.2,.42,1.02,hi?14:6,true,PI*.6,PI*.8,hi?6:2),{part:13,c:cape,reg:'cloth',r:.9,pos:[0,.93,.02],s:[1,1,.8]});
 // scudo, costruito attorno all'origine
 if(shield==='scut'){B.add(cyl(.55,.55,1.06,hi?10:4,true,-.64,1.28),{part:11,reg:'scut',r:.55,pos:[0,0,-.55]});if(hi){B.add(sph(.085,10,6),{part:11,c:'#d4cdbd',m:1,r:.3,pos:[0,0,.01],s:[1,1,.8]});for(const y of [-.53,.53])B.add(cyl(.556,.556,.03,10,true,-.64,1.28),{part:11,c:'#c09a52',m:1,r:.4,pos:[0,y,-.55]})}}
 else if(shield){const r=o.sr||.44;B.add(sph(r/.8,hi?18:9,hi?4:2,0,PI*2,0,.927),{part:11,reg:shield,r:.5,m:.25,pos:[0,0,-r/.8*.62+.02],rot:[PI/2,0,0],s:[1,.6,1],fn:null});
  // proietta il disegno sulla faccia
  const R=REG[shield],n=B.p.length/3;for(let i=0;i<n;i++)if(B.pt[i]===11){const x=B.p[i*3]/r*.5+.5,y=B.p[i*3+1]/r*.5+.5;B.uv[i*2]=(R[0]+5+x*(R[2]-10))/A;B.uv[i*2+1]=1-(R[1]+R[3]-5-y*(R[3]-10))/A}
  if(hi)B.add(sph(.07,9,6),{part:11,c:'#cf9f4c',m:1,r:.3,pos:[0,0,.12]})}
 return B}

function horse(hi,c){const B=new Build(),S=hi?10:6,k={c,reg:'horse',r:.62};
 B.add(sph(1,hi?14:8,hi?10:6),{...k,pos:[0,1.22,-.02],s:[.29,.33,.76]});B.add(sph(1,S,6),{...k,pos:[0,1.24,-.48],s:[.29,.34,.36]});B.add(sph(1,S,6),{...k,pos:[0,1.24,.46],s:[.25,.35,.3]});
 B.add(cyl(.115,.22,.78,S),{...k,part:3,pos:[0,1.66,.78],rot:[.72,0,0],s:[.75,1,1.15],pv:[1.35,.5,0,0]});B.add(sph(1,S,6),{...k,part:3,pos:[0,1.97,1.12],s:[.095,.13,.17],pv:[1.35,.5,0,0]});B.add(cyl(.062,.1,.4,S),{...k,part:3,pos:[0,1.84,1.3],rot:[2.15,0,0],pv:[1.35,.5,0,0]});
 B.add(box(.05,.72,.16),{c:'#17100b',reg:'feath',part:3,pos:[0,1.82,.66],rot:[.72,0,0],r:1,pv:[1.35,.5,0,0]});for(const x of [-.05,.05])B.add(new V.ConeGeometry(.03,.12,4),{...k,part:3,pos:[x,2.13,1.05],pv:[1.35,.5,0,0]});
 B.add(new V.ConeGeometry(.1,.85,6),{c:'#17100b',reg:'feath',part:7,pos:[0,1.02,-.88],rot:[.18,0,0],r:1,pv:[1.4,-.75,0,0]});
 for(const [x,z,p] of [[.15,.5,0],[-.15,.5,.5],[.15,-.56,PI],[-.15,-.56,PI+.5]]){const v=[1.12,z,.62,p];B.add(cyl(.115,.06,.56,S),{...k,part:1,pos:[x,.88,z],pv:v});B.add(cyl(.052,.04,.52,S),{...k,part:2,pos:[x,.34,z],pv:v});B.add(cyl(.05,.07,.1,S),{c:'#1a130d',part:2,pos:[x,.05,z+.015],pv:v})}
 B.add(cyl(.335,.345,.62,12,true,-PI/2-.2,PI+.4),{c:'#7a2218',reg:'cloth',pos:[0,1.2,-.05],rot:[-PI/2,0,0],s:[.92,1,1.06]});return B}
// carico dei muli: tende arrotolate, pali e sacchi
function soma(){const B=new Build();for(const x of [-1,1]){B.add(cyl(.2,.2,1.15,9),{c:'#b8946a',reg:'cloth',rot:[PI/2,0,0],pos:[x*.42,1.3,-.05]});B.add(sph(.19,8,6),{c:'#8a6f4c',pos:[x*.36,1.02,-.05],s:[1,1.1,1.5]});for(let i=0;i<3;i++)B.add(cyl(.03,.03,1.8,5),{c:'#7d5834',rot:[PI/2,0,0],pos:[x*(.2+i*.07),1.58+i*.03,-.05]})}B.add(box(.75,.05,.5),{c:'#6b3a20',pos:[0,1.54,-.05]});return B}
function elephant(hi){const B=new Build(),S=hi?14:8,k={c:'#6d6259',reg:'skin',r:.92},hp=[2.45,1.35,0,0];
 B.add(sph(1,hi?22:12,hi?14:8),{...k,rep:3,pos:[0,2.1,-.05],s:[.88,.98,1.6]});B.add(sph(1,S,8),{...k,pos:[0,2.0,-1.0],s:[.82,.98,.8]});B.add(sph(1,S,8),{...k,pos:[0,2.2,.95],s:[.76,.9,.75]});
 B.add(sph(1,hi?18:9,10),{...k,rep:2,part:3,pos:[0,2.62,1.95],s:[.55,.66,.62],pv:hp});for(const x of [-.2,.2])B.add(sph(1,10,8),{...k,part:3,pos:[x,3.02,1.85],s:[.3,.28,.36],pv:hp});B.add(cyl(.34,.42,.5,S),{...k,part:3,pos:[0,2.35,2.3],rot:[.9,0,0],pv:hp});
 B.add(cyl(.12,.3,1,hi?12:7,true,0,PI*2,hi?14:7),{...k,part:4,rep:2,pos:[0,.5,0],s:[1,-1,1],pv:hp}); // y 0..1 lungo la proboscide
 for(const x of [-1,1]){B.add(sph(1,hi?14:8,8),{...k,c:'#75695f',part:x>0?5:6,pos:[x*.86,2.6,1.62],s:[.5,.66,.07],rot:[0,x*-.45,0],pv:hp});
  const cv=new V.CatmullRomCurve3([[.28,2.18,2.3],[.36,1.8,2.75],[.4,1.72,3.25],[.36,1.95,3.7]].map(p=>new V.Vector3(p[0]*x,p[1],p[2])));const tg=new V.TubeGeometry(cv,hi?12:6,.085,hi?8:5);const P=tg.attributes.position,n=hi?9:6;for(let i=0;i<P.count;i++){const t=((i/n)|0)/(hi?12:6),q=cv.getPoint(t),f=1-t*.82;P.setXYZ(i,q.x+(P.getX(i)-q.x)*f,q.y+(P.getY(i)-q.y)*f,q.z+(P.getZ(i)-q.z)*f)}B.add(tg,{c:'#efe3c8',r:.35,part:3,pv:hp});
  if(hi)B.add(sph(.05,8,6),{c:'#120c08',r:.1,part:3,pos:[x*.5,2.72,2.22],pv:hp})}
 for(const [x,z,p] of [[.5,.95,0],[-.5,.95,PI],[.5,-1.05,PI*1.4],[-.5,-1.05,PI*.4]]){const v=[1.9,z,.95,p];B.add(cyl(.38,.27,1.1,S),{...k,part:1,pos:[x,1.42,z],pv:v});B.add(cyl(.26,.27,.95,S),{...k,part:2,pos:[x,.5,z],pv:v});B.add(cyl(.28,.33,.14,S),{...k,c:'#574d45',part:2,pos:[x,.07,z+.03],pv:v})}
 B.add(cyl(.03,.05,1.2,6),{...k,part:7,pos:[0,1.85,-1.72],rot:[.12,0,0],pv:[2.4,-1.65,0,0]});
 // bardatura e torre
 B.add(sph(.6,14,8,0,PI*2,0,PI*.46),{part:3,c:'#c39a55',reg:'mail',m:.9,r:.4,pos:[0,2.68,2.0],s:[.95,1.12,1.06],rot:[.5,0,0],pv:hp});B.add(cyl(.93,.95,1.7,18,true,-PI/2-.55,PI+1.1),{c:'#7d2417',reg:'cloth',rep:3,pos:[0,2.12,-.1],rot:[-PI/2,0,0],s:[1,1,1.09]});B.add(cyl(.96,.97,.14,18,true,-PI/2-.6,PI+1.2),{c:'#c79a4a',m:.7,r:.4,pos:[0,2.12,.72],rot:[-PI/2,0,0],s:[1,1,1.09]});
 const w={c:'#8b6a45',reg:'wood',r:.85};B.add(box(1.5,.14,1.75),{...w,pos:[0,3.16,-.15]});for(const x of [-1,1])B.add(box(.09,.85,1.7),{...w,pos:[x*.72,3.6,-.15]});for(const z of [-1,1])B.add(box(1.44,.85,.09),{...w,pos:[0,3.6,-.15+z*.82]});
 for(const x of [-.72,0,.72])for(const z of [-.97,.67])B.add(box(.26,.24,.11),{...w,pos:[x,4.13,z]});for(const z of [-.55,.1])for(const x of [-.72,.72])B.add(box(.11,.24,.26),{...w,pos:[x,4.13,z]});
 return B}

// ---------- animazione nel vertex shader ----------
const COMMON=`attribute float aPart;attribute vec2 aMR;attribute vec4 aPv,iA,iB,iC;varying vec2 vMR;varying float vT;uniform float uT;
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){float s=sin(a),c=cos(a);p-=o;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p+=o;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void ry(inout vec3 p,inout vec3 n,vec3 o,float a){float s=sin(a),c=cos(a);p-=o;p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);p+=o;n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}
void rz(inout vec3 p,inout vec3 n,vec3 o,float a){float s=sin(a),c=cos(a);p-=o;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p+=o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
`;
const MAN=`void anim(inout vec3 p,inout vec3 n){
 float ph=iB.x,mv=iB.y,at=iB.z,fl=iB.w,st=iC.y,wp=iC.w,P=aPart;bool isP=true;
 float seat=step(2.5,st),gd=(1.-seat)*clamp(st,0.,1.),ov=(1.-seat)*clamp(st-1.,0.,1.);
 float up=smoothstep(0.,.32,at)*(1.-smoothstep(.34,.52,at)),hitk=smoothstep(.34,.5,at)*(1.-smoothstep(.66,1.,at));
 float lv=clamp(wp-1.,0.,1.),sp=step(.5,wp);
 if(P>.5&&P<4.5){bool L=P<2.5;float f=L?ph:ph+3.14159,x=L?.1:-.1;
  if(P==2.||P==4.)rx(p,n,vec3(x,.51,0.),max(0.,cos(f))*1.15*min(mv,1.1)+gd*.32+seat*1.25);
  rx(p,n,vec3(x,.93,0.),(-sin(f)*.62*mv-gd*(L?.38:-.22)*(1.-mv*.6))*(1.-seat)-seat*1.18);rz(p,n,vec3(x,.93,0.),seat*(L?.5:-.5));}
 else{
  float idle=sin(uT*1.6+iC.x*40.)*.03;
  if(P>4.5&&P<8.5){vec3 el=vec3(-.27,1.13,0.),sh=vec3(-.27,1.4,0.);
   if(P==7.&&sp>.5||P==8.&&sp<.5)p=sh;
   float e=mix(mix(-1.,-1.5,sp),-.55,lv),s=mix(mix(.12,.12,sp),.5,lv)+idle+sin(ph)*.35*mv*(1.-lv);
   e=mix(e,-1.7,up*(1.-lv));e=mix(e,-.12,hitk);s=mix(s,mix(-2.1,1.05,lv),up);s=mix(s,mix(-1.15,-.42,lv),hitk);
   if(P==8.)rx(p,n,vec3(-.27,.85,0.),mix(0.,mix(1.,.55,lv),hitk)-(1.-lv)*up*0.);
   if(P>5.5)rx(p,n,el,e);rx(p,n,sh,s);rz(p,n,sh,-.12-.25*up*(1.-lv));}
  else if(P>8.5&&P<10.5||P==14.){vec3 el=vec3(.27,1.13,0.),sh=vec3(.27,1.4,0.);float b=P==14.||iC.z>.5?1.:0.;
   if(P>9.5)rx(p,n,el,mix(mix(-1.25,-.7,ov)+.45*gd,-.15,iC.z*smoothstep(0.,.2,at)));rx(p,n,sh,mix(mix(-.05,-.12,gd),-2.5,ov)-iC.z*smoothstep(0.,.2,at)*1.3-seat*.2+sin(ph)*-.25*mv*(1.-gd)*(1.-ov));}
  else if(P==11.){vec3 o=vec3(0.);
   float a=mix(.62,.06,gd)*(1.-ov)+seat*1.1;ry(p,n,o,a);rx(p,n,o,-1.5*ov+.05*sin(ph)*mv);
   p+=mix(mix(vec3(.36,.98,.34),vec3(.1,.94,.5),gd),vec3(0.,1.96,.12),ov)+seat*vec3(.08,.1,.05)+vec3(0.,0.,.14*up+.0*hitk);}
  else if(P==12.){ry(p,n,vec3(0.,1.5,0.),sin(uT*.7+iC.x*60.)*.3*(1.-min(mv,1.))*(1.-gd));}
  else if(P==13.){float k=clamp((1.42-p.y),0.,1.);p.z-=k*k*(.12+.55*mv)+k*.05*sin(uT*5.+p.y*7.+iC.x*30.);p.x+=k*.04*sin(uT*3.+p.y*5.+iC.x*20.);}
  float w=smoothstep(.86,1.1,p.y)*(1.-ov);if(P>.5)w=1.-ov*.7;
  rx(p,n,vec3(0.,.95,0.),w*(.13*mv+.12*gd+.24*hitk-.14*up+seat*.05));ry(p,n,vec3(0.),w*(sin(ph)*.1*mv+(up*-.35+hitk*.4)*(1.-lv)*(1.-gd*.4)));}
 p.y+=abs(cos(ph))*.045*mv*(1.-seat)-.05*gd*(1.-seat)-.13*ov;
 if(fl>0.){float d=iC.z>.5?1.:sign(iC.x-.5);if(P>8.5&&P<10.5||P>4.5&&P<8.5)rz(p,n,vec3(P<8.5?-.27:.27,1.4,0.),(P<8.5?-1.:1.)*fl*1.1);
  if(P==11.){p.x+=.35*fl;}float e=fl*fl;rx(p,n,vec3(0.),d*1.5*e);p.y+=.15*e;rz(p,n,vec3(0.),(iC.x-.5)*.3*e);}
 p*=.95+iC.x*.1;ry(p,n,vec3(0.),iA.w);p+=iA.xyz;}
`;
const QUAD=`void anim(inout vec3 p,inout vec3 n){
 float ph=iB.x,mv=iB.y,at=iB.z,fl=iB.w,P=aPart,EL=iC.w;float rear=smoothstep(0.,.35,at)*(1.-smoothstep(.55,1.,at));
 if(P==1.||P==2.){float f=ph+aPv.w;float A=mix(.72,.42,EL);if(P==2.)rx(p,n,vec3(0.,aPv.z,aPv.y),max(0.,cos(f))*mix(1.25,.6,EL)*mv*(aPv.y>0.?1.:1.));rx(p,n,vec3(0.,aPv.x,aPv.y),-sin(f)*A*mv);if(aPv.y>0.)rx(p,n,vec3(0.,aPv.x,aPv.y),-rear*mix(.0,.7,EL)*step(0.,p.x));}
 else if(P==4.){float s=p.y,L=2.35;vec2 q=p.xz;float th=mix(.12+sin(uT*1.1+iC.x*9.)*.12,1.35,rear),k=mix(.35+.25*sin(uT*1.4+iC.x*20.),1.75,rear),a=th+k*s;float c0=cos(a),s0=sin(a);
   vec3 ctr=vec3(0.,-(sin(a)-sin(th))/k*L,(cos(th)-cos(a))/k*L);p=vec3(0.,2.3,2.45)+ctr+vec3(q.x,s0*q.y,c0*q.y);vec2 m=n.xz;n=normalize(vec3(m.x,s0*m.y,c0*m.y));rx(p,n,vec3(0.,aPv.xy),-.35*rear+sin(ph*2.)*.03*mv);}
 else if(P==3.||P==5.||P==6.){if(P>4.){float g=P==5.?1.:-1.;ry(p,n,vec3(g*.45,2.6,1.7),g*(-.15-.35*(.5+.5*sin(uT*2.2+iC.x*30.))-.5*rear));}rx(p,n,vec3(0.,aPv.xy),mix(sin(ph)*.1*mv+.12*mv-.25*rear,-.35*rear+sin(ph*2.)*.03*mv,EL));}
 else if(P==7.){rx(p,n,vec3(0.,aPv.xy),mv*.7*(1.-EL)+.1);rz(p,n,vec3(0.,aPv.xy),sin(uT*2.+iC.x*40.)*.25);}
 p.y+=(1.-EL)*abs(sin(ph))*.12*mv+EL*sin(ph*2.)*.04*mv;rx(p,n,vec3(0.,1.,0.),(1.-EL)*sin(ph)*.06*mv);rz(p,n,vec3(0.),EL*sin(ph)*.03*mv);
 if(fl>0.){float e=fl*fl;rz(p,n,vec3(mix(.25,.7,EL)*sign(iC.x-.5),0.,0.),-sign(iC.x-.5)*1.45*e);p.y+=mix(.05,.1,EL)*e;}
 p*=.96+iC.x*.09;ry(p,n,vec3(0.),iA.w);p+=iA.xyz;}
`;
const uT={value:0};
function material(tex,man,lo){const code=COMMON+(man?MAN:QUAD);
 const m=new V.MeshStandardMaterial({map:tex,vertexColors:true,side:V.DoubleSide,roughness:1,metalness:1,envMapIntensity:.9});if(!lo){m.bumpMap=tex;m.bumpScale=.35}
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=code+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,aP=position;anim(aP,objectNormal);vMR=aMR;vT=iC.x;').replace('#include <begin_vertex>','vec3 transformed=aP;');
  s.fragmentShader='varying vec2 vMR;varying float vT;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.78+.42*fract(vT*7.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.32,.2),.1+.12*fract(vT*13.));').replace('#include <roughnessmap_fragment>','float roughnessFactor=vMR.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMR.x*.9;')};
 m.customProgramCacheKey=()=>'b'+man+lo;
 const d=new V.MeshDepthMaterial({depthPacking:V.RGBADepthPacking,side:V.DoubleSide});d.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>','vec3 aP=position,aN=normal;anim(aP,aN);vMR=aMR;vT=iC.x;vec3 transformed=aP;')};d.customProgramCacheKey=()=>'d'+man;
 return {m,d}}

const RED='#8e1d15',LOOK={
 astati:{crest:'#a3201a',body:'mail',bodyC:'#b9b4a8',cloth:RED},principi:{crest:'#8d1712',body:'lor',cloth:RED,greave:'#a89f8c'},triari:{crest:'#1d1a18',feather:'#a3201a',body:'lor',bodyC:'#d2ccbd',cloth:'#6b1510',greave:'#b08a4a',long:2.7},
 veliti:{helm:'wolf',body:'cloth',bodyC:'#c4b291',cloth:'#c4b291',shield:'ra',sr:.36,weapon:'spear',long:1.5},equiti:{crest:'#a3201a',body:'mail',cloth:RED,shield:'ra',sr:.38,weapon:'both',lin:'#5a4630',long:2.3},
 scipione:{helm:'gen',crest:'#c0241b',body:'lor',bodyC:'#dcc27a',gold:1,cape:'#a01c16',cloth:RED,shield:'ra',sr:.36,weapon:'sword',lin:'#5a4630'},
 mercenari:{helm:'pun',helmC:'#a87f42',body:'cloth',bodyC:'#6f5a3c',cloth:'#4b3a28',shield:'rb',lin:'#4d4434'},libici:{helm:'pun',body:'lino',bodyC:'#d9ceb2',cloth:'#3d2f4c',shield:'ra',greave:'#a87f42',long:2.7},veterani:{helm:'pun',helmC:'#d2a658',crest:'#e8e1cf',body:'mail',bodyC:'#b99a5c',cloth:'#4a1c3c',shield:'rc',greave:'#b88d48',sr:.48},
 iberi:{helm:'',body:'cloth',bodyC:'#d9cfb8',cloth:'#d9cfb8',shield:'rb',sr:.38,band:'#8c2a1c',long:1.7},
 arcieri:{helm:'',body:'cloth',bodyC:'#cbbd9e',cloth:'#cbbd9e',shield:'',weapon:'bow',band:'#5b2050'},numidi:{helm:'',body:'cloth',bodyC:'#d8cdb4',cloth:'#d8cdb4',shield:'rb',sr:.36,weapon:'spear',long:1.7},
 annibale:{helm:'pun',helmC:'#e0b862',crest:'#4c1a46',body:'mail',bodyC:'#d2a95a',gold:1,cape:'#4c1a46',cloth:'#4a1c3c',shield:'rc',sr:.38,weapon:'sword',lin:'#43352a'},
 genio:{helm:'',body:'cloth',bodyC:'#8c2a1c',cloth:'#8c2a1c',shield:'',weapon:'dolabra',band:'#3a2415'},
 torre:{helm:'pun',body:'lino',bodyC:'#a08c66',cloth:'#5a2030',shield:'',weapon:'bow'}};
// braccia, gladio e scudo visti in prima persona
function hands(o,tex){const G=new V.Group(),R=new V.Group(),L=new V.Group(),sk='#b8805a',mat=(m,r)=>new V.MeshStandardMaterial({map:tex,vertexColors:true,metalness:m,roughness:r,side:V.DoubleSide,bumpMap:tex,bumpScale:.3}),add=(g,b,m,r)=>{const q=new V.Mesh(b.plain(),mat(m,r));g.add(q);return q};
 const arm=new Build();arm.add(cyl(.046,.062,.5,16),{c:sk,rot:[PI/2,0,0],pos:[0,-.015,.3]});arm.add(sph(.05,14,10),{c:sk,pos:[0,0,.02],s:[.95,1.05,1.15]});for(let i=0;i<4;i++)arm.add(cyl(.0125,.0125,.062,8),{c:'#ad7550',rot:[0,0,PI/2],pos:[-.012,.032-i*.021,-.038]});arm.add(cyl(.013,.014,.06,8),{c:sk,rot:[.9,0,.5],pos:[.034,.02,-.03]});
 const br=new Build();br.add(cyl(.057,.07,.25,18,true),{c:'#4a2a15',rot:[PI/2,0,0],pos:[0,-.015,.27]});for(const z of [.17,.27,.37])br.add(cyl(.0655+(z-.27)*.05,.0665+(z-.27)*.05,.018,18,true),{c:'#241308',rot:[PI/2,0,0],pos:[0,-.015,z]});
 const st=new Build();for(let i=0;i<8;i++)for(const z of [.21,.32]){const a=i*PI/4;st.add(sph(.0075,6,5),{c:'#d8a850',pos:[Math.cos(a)*.066,-.015+Math.sin(a)*.066,z]})}
 for(const g of [R,L]){add(g,arm,0,.75);add(g,br,0,.7);add(g,st,1,.35)}
 const bl=new V.Shape();bl.moveTo(-.027,0);bl.lineTo(-.022,.3);bl.lineTo(-.026,.42);bl.lineTo(0,.56);bl.lineTo(.026,.42);bl.lineTo(.022,.3);bl.lineTo(.027,0);
 const S=new V.Group();const blade=new Build();blade.add(new V.ExtrudeGeometry(bl,{depth:.003,bevelEnabled:true,bevelThickness:.005,bevelSize:.007,bevelSegments:1}),{c:'#f3ead9',pos:[0,.085,-.0015],fn:null});const n=blade.uv.length/2,Rg=REG.grain;for(let i=0;i<n;i++){blade.uv[i*2]=(Rg[0]+20+blade.p[i*3]*30)/A;blade.uv[i*2+1]=1-(Rg[1]+20+blade.p[i*3+1]*30)/A}add(S,blade,.85,.32);
 const hl=new Build();hl.add(cyl(.018,.02,.13,10),{c:'#d9cdb0',pos:[0,.005,0]});hl.add(box(.105,.03,.045),{c:'#6b4220',reg:'wood',pos:[0,.075,0]});hl.add(sph(.031,12,9),{c:'#6b4220',pos:[0,-.075,0]});add(S,hl,0,.55);const gg=new Build();gg.add(box(.11,.008,.05),{c:'#d8a850',pos:[0,.093,0]});add(S,gg,1,.3);S.rotation.x=-1.05;S.position.set(0,0,-.012);R.add(S);
 const pil=new Build();pil.add(cyl(.013,.015,1.3,8),{c:'#7a5230',rot:[PI/2,0,0],pos:[0,.0,-.1]});const pt=new Build();pt.add(cyl(.006,.006,.6,6),{c:'#cfd2d4',rot:[PI/2,0,0],pos:[0,0,-1.0]});pt.add(new V.ConeGeometry(.016,.1,6),{c:'#e8ebee',rot:[-PI/2,0,0],pos:[0,0,-1.34]});const PL=new V.Group();add(PL,pil,0,.8);add(PL,pt,1,.3);PL.visible=false;R.add(PL);
 const D=new V.Group();if(o.shield==='scut'||o.shield===undefined){const s=new Build();s.add(cyl(.55,.55,1.06,24,true,-.64,1.28),{reg:'wood',c:'#a88a66',pos:[0,0,-.545]});s.add(cyl(.556,.556,1.06,24,true,-.64,1.28),{reg:'scut',pos:[0,0,-.55]});add(D,s,0,.6);const e=new Build();for(const y of [-.53,.53])e.add(cyl(.562,.562,.035,24,true,-.645,1.29),{c:'#c79d52',pos:[0,y,-.55]});for(const x of [-1,1])e.add(box(.022,1.07,.022),{c:'#c79d52',pos:[Math.sin(.64)*.556*x,0,Math.cos(.64)*.556-.55]});e.add(box(.5,.03,.012),{c:'#8d8472',pos:[0,0,-.03]});add(D,e,1,.4)}
 else{const r=.46,s=new Build(),R0=REG[o.shield||'rb'];s.add(new V.CircleGeometry(r,36),{reg:o.shield||'rb',pos:[0,0,.03]});s.add(new V.CircleGeometry(r,36),{reg:'wood',c:'#a07d56',pos:[0,0,0]});add(D,s,0,.6);const e=new Build();e.add(new V.TorusGeometry(r,.016,8,44),{c:'#c79a4a',pos:[0,0,.012]});e.add(box(.7,.03,.014),{c:'#5a3a1c',pos:[0,0,-.02]});add(D,e,.8,.4)}
 D.rotation.y=PI;L.add(D);G.add(R,L);return {G,R,L,S,PL,D}}
window.MODELS={hands,soma,atlas,soldier,horse,elephant,material,LOOK,uT,REG};
})();
