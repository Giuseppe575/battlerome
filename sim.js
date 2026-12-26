// Simulazione della battaglia: nessuna dipendenza da grafica o DOM.
(function(root){
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};

// att/def: forza in mischia; sp: passo e corsa in m/s; am: volate; rg: gittata; mor: morale iniziale
const TYPES={
 astati:   {name:'Astati',      ic:'sword',n:40,cols:10,sp:[2.3,4.0],att:1.0,def:1.0,hp:1,am:2,rg:17,mor:72,role:'front',info:'Prima linea. Lanciano il pilum prima dell’urto, poi gladio.'},
 principi: {name:'Principi',    ic:'sword',n:40,cols:10,sp:[2.3,3.9],att:1.15,def:1.15,hp:1,am:2,rg:17,mor:82,role:'second',info:'Seconda linea esperta. Danno il cambio agli astati.'},
 triari:   {name:'Triari',      ic:'spear',n:30,cols:10,sp:[2.2,3.7],att:1.15,def:1.35,hp:1,am:0,rg:0,mor:95,role:'reserve',spear:1,info:'Veterani con la lancia. Fermano cavalleria ed elefanti.'},
 veliti:   {name:'Veliti',      ic:'jav',  n:24,cols:12,sp:[3.0,5.2],att:.6,def:.5,hp:1,am:9,rg:30,mor:58,role:'light',info:'Giavellotti a distanza. Ottimi contro gli elefanti.'},
 equiti:   {name:'Cavalleria',  ic:'horse',n:20,cols:7,sp:[5,9.5],att:1.25,def:1.05,hp:1.7,am:0,rg:0,mor:80,role:'cav',cav:1,info:'Devastante sui fianchi e alle spalle. Debole contro le lance.'},
 scipione: {name:'Scipione',    ic:'eagle',n:9,cols:5,sp:[5,9.5],att:1.6,def:1.5,hp:2.6,am:0,rg:0,mor:100,role:'gen',cav:1,gen:1,info:'Il comandante e la sua scorta. Rincuora chi gli sta vicino.'},
 mercenari:{name:'Mercenari',   ic:'sword',n:40,cols:10,sp:[2.5,4.3],att:1.14,def:1.0,hp:1,am:0,rg:0,mor:74,role:'front',info:'Galli e Liguri. Urto violento, morale fragile.'},
 libici:   {name:'Fanti libici',ic:'spear',n:40,cols:10,sp:[2.2,3.8],att:1.12,def:1.2,hp:1,am:0,rg:0,mor:84,role:'second',spear:1,info:'Lancieri disciplinati. Solidi contro la cavalleria.'},
 veterani: {name:'Veterani',    ic:'sword',n:36,cols:9,sp:[2.3,4.0],att:1.34,def:1.32,hp:1,am:0,rg:0,mor:95,role:'reserve',info:'Le truppe d’Italia di Annibale. Non cedono facilmente.'},
 arcieri:  {name:'Arcieri',     ic:'jav',  n:24,cols:12,sp:[2.8,4.8],att:.45,def:.4,hp:1,am:14,rg:46,mor:56,role:'light',bow:1,info:'Lunga gittata. Inutili contro la testuggine.'},
 numidi:   {name:'Numidi',      ic:'horse',n:20,cols:7,sp:[5.4,10.5],att:1.08,def:.9,hp:1.6,am:3,rg:20,mor:78,role:'cav',cav:1,info:'Cavalieri veloci: girano sui fianchi e colpiscono alle spalle.'},
 iberi:    {name:'Alleati iberici',ic:'sword',n:40,cols:10,sp:[2.6,4.4],att:1.06,def:.92,hp:1,am:1,rg:16,mor:66,role:'front',info:'Guerrieri spagnoli con la falcata. Veloci e irruenti, meno saldi delle legioni.'},
 elefanti: {name:'Elefanti',    ic:'eleph',n:4,cols:4,sp:[2.6,5.4],att:3,def:2.2,hp:25,am:60,rg:38,mor:90,role:'ele',ele:1,bow:1,info:'Travolgono le linee chiuse. Feriti, impazziscono e calpestano tutti.'},
 annibale: {name:'Annibale',    ic:'eagle',n:9,cols:5,sp:[5,9.5],att:1.6,def:1.5,hp:2.6,am:0,rg:0,mor:100,role:'gen',cav:1,gen:1,info:'Il comandante e la sua scorta. Rincuora chi gli sta vicino.'}
};
const SCEN={
 zama:{name:'Zama',year:'202 a.C.',gen:'Scipione',text:'Annibale schiera gli elefanti davanti a tre linee. Scipione ha la cavalleria migliore.',
  roma:{astati:3,principi:3,triari:2,veliti:2,equiti:3,scipione:1},cart:{elefanti:2,mercenari:3,libici:3,veterani:2,arcieri:1,numidi:2,annibale:1}},
 canne:{name:'Canne',year:'216 a.C.',gen:'Varrone',text:'Roma ha più fanti, Cartagine più cavalli. Qui nacque il doppio accerchiamento.',
  roma:{astati:4,principi:4,triari:2,veliti:2,equiti:1,scipione:1},cart:{mercenari:4,libici:2,veterani:2,arcieri:2,numidi:4,annibale:1}},
 baecula:{name:'Baecula',year:'208 a.C.',gen:'Scipione',pun:'Asdrubale',hid:1,text:'',roma:{astati:3,scipione:1},cart:{mercenari:3,annibale:1}},
 ilipa:{name:'Ilipa',year:'206 a.C.',gen:'Scipione',pun:'Asdrubale Gisgone',hid:1,text:'',roma:{astati:3,scipione:1},cart:{mercenari:3,annibale:1}},
 campi:{name:'Campi Magni',year:'203 a.C.',gen:'Scipione',pun:'Asdrubale Gisgone',hid:1,text:'',roma:{astati:3,scipione:1},cart:{mercenari:3,annibale:1}},
 trasimeno:{name:'Trasimeno',year:'217 a.C.',gen:'Flaminio',ambush:1,lake:1,text:'All’alba, nella nebbia, i Romani marciano in colonna lungo il lago. Annibale li aspetta.',
  roma:{veliti:2,astati:4,principi:3,equiti:1,triari:2,scipione:1},cart:{mercenari:3,libici:3,veterani:1,arcieri:2,numidi:3,annibale:1}},
 trebbia:{name:'Trebbia',year:'218 a.C.',gen:'Sempronio',text:'Inverno, terreno gelato. Forze pari, pochi elefanti e ali scoperte.',
  roma:{astati:3,principi:3,triari:2,veliti:2,equiti:2,scipione:1},cart:{elefanti:1,mercenari:3,libici:3,veterani:1,arcieri:2,numidi:3,annibale:1}}
};
const FORMS={
 linea:{name:'Linea',d:'Equilibrata'},
 testuggine:{name:'Testuggine',d:'Ferma le frecce, lenta'},
 falange:{name:'Falange',d:'Solida di fronte, lenta'},
 cuneo:{name:'Cuneo',d:'Sfonda, fianchi deboli'},
 varchi:{name:'Varchi',d:'Fa passare gli elefanti'}
};
const STRATS={
 linea:{name:'Avanzata in linea',d:'Prima linea all’attacco, le altre pronte a dare il cambio.'},
 difesa:{name:'Difesa serrata',d:'Ranghi chiusi sul posto. Logora chi attacca.'},
 canne:{name:'Doppio accerchiamento',d:'Il centro tiene, ali e cavalleria chiudono ai lati e dietro.'},
 cuneo:{name:'Sfondamento al centro',d:'Tutta la fanteria a cuneo su un punto. Potente e rischioso.'},
 varchi:{name:'Varchi per gli elefanti',d:'Apre corridoi: gli elefanti passano, i giavellotti li colpiscono.'},
 ritirata:{name:'Ripiegamento ordinato',d:'Arretra, riprende fiato e morale, poi si riforma.'}
};
const LIM={x:92,z:104};

class Battle{
 constructor({scen='zama',player='roma',diff=1,army=null,enemy=null,ease=1,bon={}}={}){
  this.ease=ease;
  this.limR=SCEN[scen].lake?54:LIM.x;
  this.t=0;this.scen=scen;this.player=player;this.ai=player==='roma'?'cart':'roma';this.diff=diff;
  this.units=[];this.men=[];this.dead=[];this.shots=[];this.stuck=[];this.ev=[];this.over=null;
  this.strat={roma:'linea',cart:'linea'};this.sT={roma:0,cart:0};this.rally={roma:0,cart:0};this.aiT=8;this.lastAi=0;this.autoAll=false;
  this.G=3;this.W=100;this.head=new Int32Array(this.W*this.W);this.next=new Int32Array(1200);
  for(const side of ['roma','cart'])this.deploy(side,side===player?army||SCEN[scen][side]:enemy||SCEN[scen][side]);
  this.used={roma:[],cart:[]};this.routs={roma:0,cart:0};this.heroK=0;this.falls=0;this.eleK={roma:0,cart:0};this.genDead={};
  this.start={};for(const s of ['roma','cart'])this.start[s]=this.count(s);
  // vantaggi della campagna: ordini al campo e situazione storica
  if(bon.ai)this.strat[this.ai]=bon.ai;for(const u of this.units){if(u.side===player){if(bon.mor){u.mor=Math.min(100,u.mor+bon.mor)}if(bon.am&&u.am&&!u.T.ele)u.am+=bon.am;if(bon.att)u.T={...u.T,att:u.T.att*bon.att}}else if(bon.est){u.st=bon.est}}
  this.tick('roma');this.tick('cart');
 }
 fz(side){return side===this.player?-1:1} // verso di marcia
 // army: {tipo:quanti} oppure elenco di reparti [{t,n,xp}] (campagna)
 deploy(side,army){
  const f=this.fz(side),by={},L=Array.isArray(army)?army.map(a=>({k:a.t,n:a.n,xp:a.xp||0})):Object.entries(army).flatMap(([k,q])=>Array.from({length:q},()=>({k,xp:0})));
  for(const e of L){const r=TYPES[e.k].role;(by[r]=by[r]||[]).push(e)}
  const dir=f>0?0:Math.PI,put=(e,x,back,col)=>this.addUnit(side,e.k,clamp(x,-LIM.x+6,this.limR-7),-f*(42+back),dir,col,e.n,e.xp);
  const S=SCEN[this.scen];
  // imboscata: Roma in colonna di marcia lungo il lago, sorpresa di fianco
  if(S.ambush&&side==='roma'){const seq=[].concat(by.light||[],by.front||[],by.second||[],by.cav||[],by.reserve||[]);seq.forEach((e,i)=>{const c=i%3-1,u=this.addUnit(side,e.k,c*15+4,-f*(36+(i/3|0)*13),Math.PI/2,c,e.n,e.xp);u.daze=24+(i/3|0)*6;u.mor*=.8});(by.gen||[]).forEach(e=>this.addUnit(side,e.k,20,-f*76,Math.PI/2,0,e.n,e.xp));return}
  const row=(l,back,w)=>{if(!l)return;w=Math.min(w,(this.limR+LIM.x-50)/l.length);l.forEach((e,i)=>{const c=i-(l.length-1)/2;put(e,c*w,back,c)})};
  row(by.front,0,14.5);row(by.second,14,14.5);row(by.reserve,28,19);row(by.light,by.ele?-9:-11,24);row(by.ele,-20,34);
  const cv=by.cav||[],w=Math.max((by.front||[]).length,3)*7.25+13;
  if(S.ambush)cv.forEach((e,i)=>this.addUnit(side,e.k,-50-(i%2)*14,f*(40+(i>>1)*18),Math.PI/2,-3,e.n,e.xp));
  else cv.forEach((e,i)=>{const s=i%2?-1:1,q=i>>1;put(e,s*Math.min(80,w+(q%2)*15),2+q*6+(q>1?18:0),s*3)});
  row(by.gen,42,10);
 }
 addUnit(side,type,x,z,dir,col,cnt,xp=0){
  let T=TYPES[type];const N=Math.max(1,Math.min(T.n,cnt??T.n));
  if(type==='scipione')T={...T,name:SCEN[this.scen].gen};if(type==='annibale'&&SCEN[this.scen].pun)T={...T,name:SCEN[this.scen].pun};
  if(xp)T={...T,att:T.att*(1+.07*xp),def:T.def*(1+.06*xp),mor:Math.min(100,T.mor+5*xp)};
  const u={id:this.units.length,side,type,T,x,z,dir,col,cx:x,cz:z,n0:T.n,start:N,xp,men:[],form:'linea',order:{k:'hold'},auto:true,
   mor:T.mor,st:100,am:T.am,state:'ok',contact:0,flank:0,charge:0,vol:0,loss:0,hx:x,hz:z,run:false,moving:0,kills:0,lvl:0};
  this.units.push(u);u.slots=this.slots(u,N);
  for(let i=0;i<N;i++){
   const p=this.slotPos(u,i),s={u,slot:i,x:p[0]+rnd(-.2,.2),z:p[1]+rnd(-.2,.2),rot:dir+rnd(-.1,.1),hp:T.hp,ph:rnd(TAU),mv:0,atk:0,cd:rnd(1.5),tg:null,ac:rnd(.4),fall:0,fd:Math.random()<.5?1:-1,kx:0,kz:0,ky:0,y:0,r:Math.random(),wp:T.spear?1:(T.am&&!T.bow&&!T.cav?1:0),gd:0,lead:T.gen&&i===0,berserk:0};
   u.men.push(s);this.men.push(s);
  }
  return u;
 }
 // ---------- schieramento prima della battaglia ----------
 zone(x,z){const f=-this.fz(this.player),am=SCEN[this.scen].ambush&&this.player==='cart';x=clamp(x,-LIM.x+7,this.limR-8);z*=f;z=clamp(z,am&&x<-38?-84:27,98);return [x,z*f]}
 place(u,x,z){[x,z]=this.zone(x,z);const f=this.fz(u.side);u.dir=z*-f<20?Math.PI/2:f>0?0:Math.PI;u.x=u.cx=u.hx=x;u.z=u.cz=u.hz=z;for(const m of u.men){const p=this.slotPos(u,m.slot);m.x=p[0]+(m.r-.5)*.35;m.z=p[1]+(m.r*7%1-.5)*.35;m.rot=u.dir}u.order={k:'hold',dir:u.dir}}
 onto(u,x,z){let b=null,bd=1;for(const v of this.units){if(v===u||v.side!==u.side)continue;const d=Math.max(Math.abs(v.x-x)/11,Math.abs(v.z-z)/8);if(d<bd){bd=d;b=v}}return b}
 mark0(){for(const u of this.units)if(u.x0===undefined){u.x0=u.x;u.z0=u.z;u.T0=u.T}}
 preset(k){const f=-this.fz(this.player),U=this.units.filter(u=>u.side===this.player);if(k==='auto'){for(const u of U)this.place(u,u.x0,u.z0);return}
  const by=r=>U.filter(u=>r.includes(u.T0.role)),inf=['front','second','reserve'].flatMap(r=>by([r])),n=inf.length,cv=by(['cav']),mid=(this.limR-LIM.x)/2,av=this.limR+LIM.x-46;let w=0;
  const per=k==='larga'?Math.max(3,Math.ceil(n*.62)):3,sp=Math.min(14.5,av/per);
  inf.forEach((u,i)=>{const r=i/per|0,c=i%per,m=Math.min(per,n-r*per);const x=mid+(c-(m-1)/2)*sp;w=Math.max(w,Math.abs(x-mid));this.place(u,x,f*(42+r*13))});
  if(!SCEN[this.scen].ambush)cv.forEach((u,i)=>{const s=i%2?-1:1,q=i>>1;this.place(u,mid+s*Math.min(w+20+(q%2)*15,(this.limR+LIM.x)/2-8),f*(44+(q>>1)*18+(q%2)*5))});
  for(const u of U)if(!inf.includes(u)&&!cv.includes(u))this.place(u,u.x0,u.T0.gen?f*Math.min(96,42+Math.ceil(n/per)*13+12):u.z0)}
 // la posizione decide il compito: davanti prima linea, dietro ricambio e riserva
 settle(){const f=-this.fz(this.player),U=this.units.filter(u=>u.side===this.player),L=U.filter(u=>['front','second','reserve'].includes(u.T0.role));if(!L.length)return;const z0=Math.min(...L.map(u=>u.z*f));
  for(const u of L){const d=u.z*f-z0;u.T={...u.T0,role:d<9?'front':d<23?'second':'reserve'};u.col=u.x/14.5}
  for(const u of U){if(u.T0.cav&&!u.T0.gen)u.col=(Math.sign(u.x-(this.limR-LIM.x)/2)||1)*3;if(u.T0.role==='light')u.col=u.x/20}
  // il nemico vede il fronte e, se è molto largo, porta avanti la seconda linea per non farsi avvolgere
  const E=this.units.filter(u=>u.side===this.ai),ef=E.filter(u=>u.T0.role==='front').length;let need=Math.max(0,L.filter(u=>u.T.role==='front').length-ef);this.wide=0;for(const u of E.filter(u=>u.T0.role==='second').sort((a,b)=>Math.abs(b.x0)-Math.abs(a.x0))){const go=need-->0;u.T=go?{...u.T0,role:'front'}:u.T0;const s=Math.sign(u.x0)||(this.wide%2?-1:1);if(go)this.wide++;this.place0(u,go?clamp(s*(ef*7.25+7+((this.wide-1)>>1)*14.5),-LIM.x+8,this.limR-8):u.x0,go?-this.fz(this.ai)*46:u.z0)}}
 place0(u,x,z){if(SCEN[this.scen].ambush){return}for(const m of u.men){m.x+=x-u.x;m.z+=z-u.z}u.x=u.cx=u.hx=x;u.z=u.cz=u.hz=z;u.col=x/14.5}
 slots(u,n){
  const T=u.T,o=[];let c=T.cols,sx=1.15,sz=1.4;
  if(T.ele){sx=8.5;sz=9}else if(T.cav){sx=1.9;sz=3}else if(T.role==='light'){sx=1.9;sz=2.2}
  const f=(T.ele||T.role==='light')?'linea':u.form;
  if(f==='cuneo'){let i=0,r=0;while(i<n){const w=Math.min(1+r*2,n-i);for(let k=0;k<w;k++)o.push([(k-(w-1)/2)*sx,r*sz*.9,r]);i+=w;r++}
   const d=(r-1)*sz*.45;o.forEach(p=>p[1]-=d);return o}
  if(f==='testuggine'){c=Math.ceil(Math.sqrt(n*1.15));sx=.8;sz=.9}
  if(f==='falange'){sx=.86;sz=1.05}
  const rows=Math.ceil(n/c),half=Math.ceil(c/2);
  for(let i=0;i<n;i++){const r=(i/c)|0,k=i%c,w=r===rows-1?n-r*c:c;let x=(k-(w-1)/2)*sx;
   if(f==='varchi')x+=(k<w/2?-1:1)*3.1;
   o.push([x,(r-(rows-1)/2)*sz,r])}
  return o;
 }
 slotPos(u,i){const p=u.slots[i]||[0,0],s=Math.sin(u.dir),c=Math.cos(u.dir);return [u.x-c*p[0]-s*p[1],u.z+s*p[0]-c*p[1]]}
 // riassegna i posti in modo che nessuno attraversi tutta la formazione
 reform(u){
  const n=u.men.length;if(!n)return;u.slots=this.slots(u,n);
  const s=Math.sin(u.dir),c=Math.cos(u.dir),L=u.men.map(m=>({m,b:-(m.x-u.x)*s-(m.z-u.z)*c,l:-(m.x-u.x)*c+(m.z-u.z)*s})).sort((a,b)=>a.b-b.b);
  let i=0;while(i<n){let j=i;while(j<n&&u.slots[j][2]===u.slots[i][2])j++;L.slice(i,j).sort((a,b)=>a.l-b.l).forEach((e,k)=>e.m.slot=i+k);i=j}
 }
 setForm(u,f){if(f==='testuggine'&&u.side!=='roma')f='falange';if(f==='falange'&&u.side==='roma')f='testuggine';
  if(u.T.ele||u.T.role==='light'||(u.T.cav&&f!=='cuneo'))f='linea';if(u.form===f)return;u.form=f;this.reform(u)}
 setOrder(u,o){const p=u.order;if(p.k===o.k&&p.t===o.t&&o.k==='atk'&&!o.path)return;
  u.order=o;if(o.k==='hold'){o.dir=o.dir??u.dir}}
 count(side){let n=0;for(const u of this.units)if(u.side===side)n+=u.men.length*(u.T.ele?6:1);return n}
 power(side){let n=0;for(const u of this.units)if(u.side===side&&u.state==='ok')n+=u.men.length*(u.T.ele?10:u.T.cav?1.8:1)*(.4+.6*u.mor/100);return n}
 live(side){return this.units.filter(u=>u.side===side&&u.state==='ok'&&u.men.length)}
 // ---------- ordini del giocatore ----------
 cmdMove(us,x,z){const n=us.length;const mx=us.reduce((a,u)=>a+u.cx,0)/n,mz=us.reduce((a,u)=>a+u.cz,0)/n;
  for(const u of us){u.auto=false;const tx=clamp(x+(n>1?u.cx-mx:0),-LIM.x+6,this.limR-6),tz=clamp(z+(n>1?u.cz-mz:0),-LIM.z+8,LIM.z-8);
   u.order={k:'move',help:1,x:tx,z:tz,run:Math.hypot(tx-u.cx,tz-u.cz)>30||u.T.cav}}}
 cmdAttack(us,t){for(const u of us){u.auto=false;u.order={k:'atk',t,run:true}}}
 // porta i reparti in aiuto di un compagno: attaccano chi lo sta impegnando
 cmdSupport(us,f){const [e,d]=this.near(f,this.live(f.side==='roma'?'cart':'roma'));for(const u of us){if(u===f)continue;u.auto=false;if(e&&d<32)u.order={k:'atk',t:e,run:true};else u.order={k:'move',help:1,x:clamp(f.cx-Math.sin(f.dir)*9,-LIM.x+6,LIM.x-6),z:clamp(f.cz-Math.cos(f.dir)*9,-LIM.z+8,LIM.z-8),run:true}}}
 helperFor(f){let b=null,bt=1e9;for(const u of this.live(f.side)){if(u===f||u.contact>0||u.hero||u.T.gen||u.T.ele||u.sos||u.order.k==='atk'&&!u.auto||u.men.length<u.n0*.45||u.T.role==='light'&&u.am<=0)continue;const t=Math.hypot(u.cx-f.cx,u.cz-f.cz)/u.T.sp[1]+(u.T.role==='light'?9:0)+(u.T.role==='front'?4:0);if(t<bt){bt=t;b=u}}return b}
 cmdHold(us){for(const u of us){u.auto=false;u.x=u.cx;u.z=u.cz;u.order={k:'hold',dir:u.dir};this.reform(u)}}
 cmdAuto(us){for(const u of us)u.auto=true}
 cmdRally(side){if(this.rally[side]>0)return false;this.rally[side]=60;
  for(const u of this.units)if(u.side===side&&u.men.length){u.mor=Math.min(100,u.mor+26);u.st=Math.min(100,u.st+22);
   if(u.state==='rout'&&u.men.length>u.n0*.25&&!u.mad){u.state='ok';u.mor=Math.max(u.mor,48);u.x=u.cx;u.z=u.cz;u.dir=this.fz(side)>0?0:Math.PI;u.order={k:'hold'};u.auto=true;this.reform(u)}}
  this.ev.push({k:'horn',side});return true}
 setStrat(side,s){if(!this.used[side].includes(s))this.used[side].push(s);this.strat[side]=s;this.sT[side]=0;for(const u of this.units)if(u.side===side){u.auto=true;u.hx=u.cx;u.hz=u.cz;u.path=0}
  this.ev.push({k:'horn',side});this.tick(side)}
 // ---------- strategia d'armata ----------
 near(u,list,pen){let b=null,bd=1e9;for(const e of list){const d=Math.hypot(e.cx-u.cx,(e.cz-u.cz))+(pen?pen(e):0);if(d<bd){bd=d;b=e}}return [b,b?Math.hypot(b.cx-u.cx,b.cz-u.cz):1e9]}
 tick(side){
  const S=this.strat[side],f=this.fz(side),foe=this.live(side===this.player?this.ai:this.player),own=this.live(side);if(!foe.length)return;
  const inf=foe.filter(e=>!e.T.cav&&!e.T.ele),ele=foe.filter(e=>e.T.ele),cav=foe.filter(e=>e.T.cav&&!e.T.gen),front=own.filter(u=>u.T.role==='front');
  const base=front.length?front:own,fzm=base.reduce((a,u)=>a+u.cz,0)/base.length;
  const ex=inf.length?inf.reduce((a,u)=>a+u.cx,0)/inf.length:0,hw=inf.length?Math.max(...inf.map(u=>Math.abs(u.cx-ex)))+8:20,ez=(inf.length?inf:foe).reduce((a,u)=>a+u.cz,0)/(inf.length||foe.length);
  const maxc=Math.max(...base.map(u=>Math.abs(u.col)));
  const go=(u,x,z,run)=>{x=Math.min(x,this.limR-7);if(Math.hypot(x-u.x,z-u.z)>2.5)this.setOrder(u,{k:'move',x:clamp(x,-LIM.x+5,LIM.x-5),z:clamp(z,-LIM.z+6,LIM.z-6),run,dir:f>0?0:Math.PI});else if(u.order.k!=='hold')this.setOrder(u,{k:'hold',dir:f>0?0:Math.PI})};
  const atk=(u,t,run=true,path)=>{if(t)this.setOrder(u,{k:'atk',t,run,path})};
  for(const u of own){
   if(u.daze>this.t&&!u.contact)continue;
   if(u.hero){const h=u.hero;if(h.follow){const [e,d]=this.near({cx:h.x,cz:h.z},foe);if(d<15)atk(u,e);else{const x=h.x-Math.sin(h.rot)*1.5,z=h.z-Math.cos(h.rot)*1.5;if(Math.hypot(x-u.x,z-u.z)>4)u.order={k:'move',x:clamp(x,-LIM.x,LIM.x),z:clamp(z,-LIM.z,LIM.z),run:h.mv>.8,dir:h.rot}}continue}}
   if(!u.auto)continue;const r=u.T.role;const [ne,nd]=this.near(u,foe,e=>e.T.gen?15:0);
   if(r!=='gen'&&!(r==='light'&&u.am>0)&&(foe.length<=3||own.length<=3||this.t>540)){this.setForm(u,'linea');atk(u,ne);continue}const eleNear=ele.some(e=>Math.hypot(e.cx-u.cx,e.cz-u.cz)<34&&(u.cz-e.cz)*f<6);
   if(r==='gen'){const z=fzm-f*(S==='ritirata'?26:34);if(nd<13)atk(u,ne);else go(u,u.hx,z,Math.abs(z-u.cz)>25);continue}
   if(r==='ele'){if(S==='ritirata')go(u,u.hx,u.hz-f*25,true);else if(S==='difesa'){if(nd<26)atk(u,ne);else go(u,u.hx,u.hz)}else atk(u,this.near(u,inf.length?inf:foe,e=>e.T.role==='light'?12:0)[0]);continue}
   if(r==='light'){
    const tl=ele.length&&u.T.type!=='x'?ele.concat(inf):inf.length?inf:foe;const [t,d]=this.near(u,tl,e=>e.T.ele?-14:0);
    if(u.am<=0||S==='ritirata'){go(u,u.col*20,fzm-f*24,true);continue}
    if(nd<11&&!u.contact||nd<8){go(u,u.cx,fzm-f*18,true);continue}
    if(S==='difesa'&&d>u.T.rg)go(u,u.hx,u.hz);else atk(u,t,false);continue}
   if(r==='cav'){
    const sgn=Math.sign(u.col)||1;
    if(S==='ritirata'){go(u,u.hx,u.hz-f*30,true);continue}
    if(S==='difesa'){if(nd<24&&!ne.T.ele)atk(u,ne);else go(u,u.hx,u.hz);continue}
    const [c,cd]=this.near(u,cav);
    if(c&&(cd<48||S!=='canne')&&cd<75){atk(u,c);continue}
    if(u.order.k==='atk'&&u.order.t.state==='ok'&&u.order.t.men.length&&!u.order.t.T.ele)continue;
    const [t]=this.near(u,(inf.length?inf:foe),e=>(e.contact?-25:0)+(e.T.spear?14:0)+(e.T.role==='light'?-12:0));
    atk(u,t,true,[[ex+sgn*(hw+15),u.cz+f*8],[ex+sgn*(hw+13),ez+f*16]]);continue}
   // fanteria di linea
   const line=r==='front'?0:r==='second'?1:2,spcOf=line===2?19:14.5;
   if(S==='ritirata'){this.setForm(u,'linea');if(this.sT[side]<22)go(u,u.hx,u.hz-f*28,nd<20);else if(nd<14)atk(u,ne);else go(u,u.hx,u.hz-f*28);continue}
   if(S==='difesa'){this.setForm(u,eleNear?'varchi':'testuggine');if(u.contact&&u.side==='roma'&&!eleNear)this.setForm(u,'linea');
    if(nd<9)atk(u,ne,false);else go(u,u.hx,u.hz);continue}
   if(S==='varchi'){const any=eleNear;this.setForm(u,any?'varchi':'linea');const nn=this.near(u,inf.length?inf:foe);
    if(!any){if(line===0||nn[1]<18)atk(u,nn[0])}else if(nd<9&&!ne.T.ele)atk(u,ne,false);else if(!u.contact)this.setOrder(u,{k:'hold',dir:f>0?0:Math.PI});if(any||line===0)continue}
   if(S==='canne'){const wing=maxc>0&&Math.abs(u.col)>=maxc-.6&&line===0||line===1;
    this.setForm(u,eleNear?'varchi':!wing&&line===0&&(!u.contact||u.side==='cart')?'testuggine':'linea');
    if(wing){if(u.order.k==='atk'&&u.order.path&&u.order.t.state==='ok')continue;const sg=Math.sign(u.col)||(u.id%2?1:-1);
     const [t]=this.near(u,inf.length?inf:foe,e=>-sg*(e.cx-ex)*.6);
     if(u.contact)atk(u,ne);else atk(u,t,true,[[ex+sg*(hw+5),ez-f*4]])}
    else if(line===0){if(nd<8)atk(u,ne,false);else go(u,u.hx,u.hz+f*Math.min(22,this.sT[side]*.8))}
    else {if(nd<15)atk(u,ne);else go(u,u.hx,fzm-f*(13*line))}continue}
   if(S==='cuneo'){this.setForm(u,eleNear?'varchi':line<2?'cuneo':'linea');
    if(line<2){const [t]=this.near(u,inf.length?inf:foe,e=>Math.abs(e.cx)*.9);atk(u,t)}else if(nd<14)atk(u,ne);else go(u,u.col*spcOf*.6,fzm-f*20);continue}
   // linea
   this.setForm(u,eleNear?'varchi':'linea');const pal=own.filter(v=>v.T.role==='front'&&Math.abs(v.cx-u.cx)<11);
   const weak=line===1?(!pal.length||pal.some(v=>v.men.length<v.n0*.6||v.mor<42)):(base.length&&own.filter(v=>v.T.role!=='reserve'&&v.T.role!=='cav'&&v.T.role!=='gen'&&v.T.role!=='light').length<=3);
   if(line===0||nd<13||weak&&nd<60)atk(u,this.near(u,foe,e=>(e.T.gen?20:0)+(e.T.role==='light'?8:0)+(e.T.cav?14:0)+(e.T.ele?10:0)+Math.abs(e.cx-u.cx)*.5)[0],nd<26);
   else go(u,u.hx,fzm-f*13*line);
  }
 }
 think(){ // comandante avversario
  const a=this.ai,p=this.player,S=this.strat[a],dw=this.t-this.lastAi;let n=null;
  const A=this.live(a),P=this.live(p);if(!A.length||!P.length)return;
  const mor=A.reduce((s,u)=>s+u.mor,0)/A.length,cont=A.filter(u=>u.contact>0).length,cv=l=>l.filter(u=>u.T.cav&&!u.T.gen).reduce((s,u)=>s+u.men.length,0),pe=P.some(u=>u.T.ele);
  if(this.rally[a]<=0&&(mor<46||this.units.filter(u=>u.side===a&&u.state==='rout'&&u.men.length>u.n0*.3).length>1)){this.cmdRally(a);this.ev.push({k:'msg',side:a,m:(a==='cart'?SCEN[this.scen].pun||'Annibale':SCEN[this.scen].gen)+' rincuora i suoi'})}
  if(dw<(this.diff>1?24:38))return;
  if(a==='roma'&&pe&&S!=='varchi')n='varchi';
  else if(a==='roma'&&!pe&&S==='varchi')n='linea';
  else if(mor<44&&cont<2&&!this.didRet){n='ritirata';this.didRet=1}
  else if(S==='ritirata')n='difesa';
  else if(S==='difesa'&&dw>45)n='linea';
  else if(this.diff>0&&(this.strat[p]==='difesa'||cv(A)>cv(P)*1.35)&&S!=='canne'&&!this.didCan){n='canne';this.didCan=1}
  else if(this.diff>0&&this.strat[p]==='canne'&&S!=='cuneo')n='cuneo';
  else if(S==='canne'&&dw>60)n='linea';
  if(n&&n!==S){this.lastAi=this.t;this.setStrat(a,n);this.ev.push({k:'strat',side:a,s:n})}
 }
 // ---------- passo di simulazione ----------
 step(dt){
  if(this.over)return;this.t+=dt;
  const W=this.W,G=this.G,h=this.head,nx=this.next,M=this.men;h.fill(-1);
  for(let i=0;i<M.length;i++){const s=M[i],c=clamp((s.x/G+W/2)|0,0,W-1)+W*clamp((s.z/G+W/2)|0,0,W-1);nx[i]=h[c];h[c]=i}
  for(const k of ['roma','cart']){this.sT[k]+=dt;this.rally[k]=Math.max(0,this.rally[k]-dt)}
  this.pol=(this.pol||0)-dt;if(this.pol<=0){this.pol=.8;this.tick('roma');this.tick('cart')}
  this.aiT-=dt;if(this.aiT<=0){this.aiT=4;this.think()}
  for(const u of this.units)if(u.men.length)this.stepUnit(u,dt);
  for(let i=M.length-1;i>=0;i--)this.stepMan(M[i],dt,i);
  for(let i=M.length-1;i>=0;i--)if(M[i].gone||M[i].isDead){M[i]=M[M.length-1];M.pop()}
  for(const s of this.dead)if(s.fall<1||s.ky||s.y>0){s.fall=Math.min(1,s.fall+dt*2.4);s.x+=s.kx*dt;s.z+=s.kz*dt;s.kx*=1-3*dt;s.kz*=1-3*dt;if(s.y>0||s.ky>0){s.ky-=9.8*dt;s.y+=s.ky*dt;if(s.y<=0){s.y=0;s.ky=0}}}
  this.stepShots(dt);
  this.endT=(this.endT||0)-dt;if(this.endT<=0){this.endT=.5;const a=this.live('roma').filter(u=>!u.T.gen).length,b=this.live('cart').filter(u=>!u.T.gen).length;
   if(!a||!b){this.over={win:a?'roma':b?'cart':'roma'};this.ev.push({k:'over'})}}
 }
 stepUnit(u,dt){
  const T=u.T,m=u.men,n=m.length;let cx=0,cz=0,en=0;for(const s of m){cx+=s.x;cz+=s.z;if(s.tg&&s.inR)en++}
  u.cx=cx/n;u.cz=cz/n;u.contact=en?1.2:Math.max(0,u.contact-dt);u.flank=Math.max(0,u.flank-dt);u.charge=Math.max(0,u.charge-dt);u.vol-=dt;
  // morale
  let d=u.contact?.12:1.3,sup=0;const enemies=this.units;
  if(u.flank>0&&u.contact)d-=1.1;if(u.st<20)d-=.5;
  for(const v of enemies){if(!v.men.length)continue;const q=Math.abs(v.cx-u.cx)+Math.abs(v.cz-u.cz);if(q>34)continue;
   if(v.side===u.side){if(v.T.gen&&v!==u&&v.state==='ok')d+=1;if(v!==u&&!v.contact&&u.contact&&q<22&&v.state==='ok'&&!v.T.gen&&v.T.role!=='light'&&!sup){sup=1;d+=.55}}else if(v.T.ele&&q<17&&!T.ele&&!T.spear&&u.form!=='varchi')d-=1.3}
  u.mor=clamp(u.mor+d*dt,0,Math.max(T.mor,u.mor));
  if(u.state==='ok'&&u.mor<14&&!T.gen||u.state==='ok'&&n<=u.n0*.12&&!T.gen&&!T.ele)this.rout(u);
  {const bad=u.state==='ok'&&u.contact>0&&(u.mor<38||n<u.n0*.5&&u.mor<62||u.flank>0&&u.mor<52);if(bad&&!u.sos){u.sos=1;if(u.side===this.player&&this.t-(u.sosT??-99)>25){u.sosT=this.t;this.ev.push({k:'sos',u})}}else if(u.sos&&(u.state!=='ok'||!u.contact&&u.mor>44||u.mor>60))u.sos=0}
  if(u.state==='rout'){if(u.mad){u.mad-=dt}return}
  // movimento del reparto
  const o=u.order;let gx=u.x,gz=u.z,face=o.dir??u.dir,sp=0,mv=false;const F=u.form;
  let run=!!o.run&&u.st>8;let vmax=run?T.sp[1]:T.sp[0];if(F==='testuggine')vmax=1.3;if(F==='falange')vmax=1.7;vmax*=.78+.22*u.st/100;
  u.shoot=null;
  if(o.k==='atk'){const t=o.t;
   if(!t.men.length||t.state!=='ok'){u.x=u.cx;u.z=u.cz;if(o.next){u.order=o.next}else{u.order={k:'hold',dir:this.fz(u.side)>0?0:Math.PI};if(!u.auto){const [q,qd]=this.near(u,this.live(t.side));if(q&&qd<22)u.order={k:'atk',t:q,run:true}}}this.reform(u)}
   else{gx=t.cx;gz=t.cz;let D=Math.hypot(gx-u.x,gz-u.z);
    if(o.path&&o.path.length&&!u.contact){const w=o.path[0];gx=w[0];gz=w[1];if(Math.hypot(gx-u.x,gz-u.z)<7||D<12)o.path.shift();mv=true}
    else{const ranged=T.am&&u.am>0;
     if(ranged&&(T.role==='light')){if(D<T.rg*.92){u.shoot=t;face=Math.atan2(t.cx-u.x,t.cz-u.z)}else mv=true}
     else{if(ranged&&D<T.rg+4&&!T.ele&&!(u.contact)){u.shoot=t}
      if(u.contact&&!T.ele){vmax*=.3;mv=D>3.2}else mv=D>1.5;
      if(!u.contact&&D<26&&run)u.lvl=1;}
    }
    if(T.ele)u.shoot=t;
   }}
  else if(o.k==='move'&&o.help&&this.arrive(u,o)){}
  else if(o.k==='move'){if(Math.hypot(o.x-u.x,o.z-u.z)>.8){gx=o.x;gz=o.z;mv=true}else{u.order={k:'hold',dir:o.dir??(this.fz(u.side)>0?0:Math.PI)};u.turn=1}}
  if(o.k==='hold'&&T.am&&u.am>0){const [q,qd]=this.near(u,this.live(u.side==='roma'?'cart':'roma'));if(q&&qd<T.rg+2){u.shoot=q;if(T.role==='light')face=Math.atan2(q.cx-u.x,q.cz-u.z)}}
  if(o.k==='hold'&&!u.contact){const [q,qd]=this.near(u,this.live(u.side==='roma'?'cart':'roma'));if(q&&qd<24)face=Math.atan2(q.cx-u.x,q.cz-u.z)}
  if(mv){const dx=gx-u.x,dz=gz-u.z,D=Math.hypot(dx,dz)||1,want=Math.atan2(dx,dz);
   const back=o.k==='move'&&o.dir!==undefined&&Math.abs(wrap(want-o.dir))>2.2&&D<9;face=back?u.dir:want;
   const lag=Math.hypot(u.cx-u.x,u.cz-u.z);let v=vmax;if(lag>3)v*=.55;if(lag>7)v*=.25;if(Math.abs(wrap(face-u.dir))>1.2&&!back)v*=.45;v=Math.min(v,D/dt);u.x+=dx/D*v*dt;u.z+=dz/D*v*dt;sp=v}
  const da=wrap(face-u.dir);if(Math.abs(da)>1.7){u.dir=face;this.reform(u)}else u.dir=wrap(u.dir+clamp(da,-1.4*dt,1.4*dt));
  u.moving=sp;u.running=run&&sp>T.sp[0]*1.1;
  if(u.running)u.fast=1.6;else u.fast=Math.max(0,(u.fast||0)-dt);
  u.st=clamp(u.st+(u.contact?-.75:u.running?(T.cav?-.7:-1.5):sp>.5?.25:1.8)*dt,0,100);
  if(!u.contact)u.fresh=1;else if(u.fresh){u.fresh=0;if(u.fast>0){u.charge=4;this.ev.push({k:'charge',x:u.cx,z:u.cz,cav:T.cav,side:u.side})}}
  // lanci
  if(u.shoot&&u.vol<=0&&u.am>0){const t=u.shoot,D=Math.hypot(t.cx-u.cx,t.cz-u.cz);
   if(D<T.rg+5&&t.men.length&&(!u.contact||T.ele)){u.am--;u.vol=T.ele?1.6:T.bow?4.2:T.role==='light'?3.6:3.2;
    let k=0;for(const s of m){if(T.ele){for(let q=0;q<2;q++)this.fire(s,t,rnd(.6),3.6);continue}
     if(T.role==='front'||T.role==='second'){if(u.slots[s.slot]?.[2]>1)continue}
     s.thr=.001;s.tg=null;this.fire(s,t,.35+rnd(.5),1.7);k++}
    this.ev.push({k:T.bow?'arrows':'pila',x:u.cx,z:u.cz});if(u.am===0&&!T.spear)for(const s of m)s.wp=0}}
 }
 // spostato a mano dal giocatore: quando arriva vicino al nemico entra in battaglia da solo
 arrive(u,o){const D=Math.hypot(o.x-u.x,o.z-u.z);if(D>14||u.T.role==='light')return false;const [q,qd]=this.near(u,this.live(u.side==='roma'?'cart':'roma'));if(!q||!(qd<10||D<2.5&&qd<28))return false;u.order={k:'atk',t:q,run:true};return true}
 fire(s,t,delay,h){const q=t.men[(Math.random()*t.men.length)|0];if(!q||this.shots.length>420)return;const T=s.u.T;this.shots.push({s,q,x:s.x,z:s.z,y:h,h,t:-delay,bow:T.bow?1:0,side:s.u.side,pow:T.bow?.52:T.role==='light'?.72:.95})}
 stepShots(dt){const A=this.shots;for(let i=A.length-1;i>=0;i--){const a=A[i];a.t+=dt;if(a.t<0)continue;
   if(!a.go){if(a.s.isDead){A[i]=A[A.length-1];A.pop();continue}a.go=1;a.x0=a.s.x;a.z0=a.s.z;const D=Math.hypot(a.q.x-a.x0,a.q.z-a.z0),sp=a.bow?27:17;a.T=Math.max(.35,D/sp);const e=a.hero?.08:.7+D*.028;const v=a.q.u.moving*.8;a.x1=a.q.x+Math.sin(a.q.u.dir)*v*a.T+rnd(-e,e);a.z1=a.q.z+Math.cos(a.q.u.dir)*v*a.T+rnd(-e,e);a.ap=1+D*(a.bow?.2:.13)}
   const k=Math.min(1,a.t/a.T);a.x=a.x0+(a.x1-a.x0)*k;a.z=a.z0+(a.z1-a.z0)*k;const e1=.2;a.y=a.h+(e1-a.h)*k+4*a.ap*k*(1-k);a.vy=((e1-a.h)+4*a.ap*(1-2*k))/a.T;a.vh=Math.hypot(a.x1-a.x0,a.z1-a.z0)/a.T;
   if(k>=1){this.land(a);A[i]=A[A.length-1];A.pop()}}}
 land(a){let b=null,bd=1.15;this.around(a.x1,a.z1,3,s=>{if(s.u.side===a.side)return;const d=Math.hypot(s.x-a.x1,s.z-a.z1)-(s.u.T.ele?1.3:s.u.T.cav?.5:0);if(d<bd){bd=d;b=s}});
  if(!b){this.ev.push({k:'ground',x:a.x1,z:a.z1});this.stuck.push(a);if(this.stuck.length>260)this.stuck.shift();return}
  if(a.hero){this.ev.push({k:'hero',w:'pila'});this.hurt(b,b.u.T.ele?3.5:1.6,a.s,a.x0,a.z0,1);if(b.isDead){this.heroK++;if(a.s.hero)a.s.hero.kills++}return}
  const u=b.u,F=u.form,fr=Math.cos(Math.atan2(a.x0-b.x,a.z0-b.z)-b.rot)>.2;let p=.62;if(F==='testuggine')p=.07;else if(F==='falange')p=fr?.25:.6;else if(u.T.role==='light'||u.T.cav)p=.72;else if(fr)p=.42;
  if(u.T.ele){this.hurt(b,a.pow*(a.bow?.5:this.strat[a.side]==='varchi'?2:1.7),a.s,a.x0,a.z0,1);return}
  if(Math.random()<p)this.hurt(b,a.pow*rnd(.6,1.3)/Math.sqrt(u.T.def),a.s,a.x0,a.z0,1),this.ev.push({k:'flesh',x:b.x,z:b.z});else this.ev.push({k:'block',x:b.x,z:b.z})}
 around(x,z,R,fn){const W=this.W,G=this.G,M=this.men,x0=clamp(((x-R)/G+W/2)|0,0,W-1),x1=clamp(((x+R)/G+W/2)|0,0,W-1),z0=clamp(((z-R)/G+W/2)|0,0,W-1),z1=clamp(((z+R)/G+W/2)|0,0,W-1);
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)for(let q=this.head[i+W*j];q>=0;q=this.next[q]){const s=M[q];if(s&&!s.isDead)fn(s)}}
 stepMan(s,dt,idx){
  const u=s.u,T=u.T;if(s.isDead)return;if(s.hero){this.stepHero(s,dt);return}s.cd-=dt;s.ac-=dt;if(s.atk>0){s.atk+=dt*(T.ele?.8:1.9);if(s.atk>=1)s.atk=0}
  if(s.thr>0){s.thr+=dt*1.5;s.atk=Math.min(.99,s.thr);if(s.thr>=1){s.thr=0;s.atk=0}}
  let tx,tz,want=u.dir,vmax,R;s.inR=false;
  if(u.state==='rout'){const f=this.fz(u.side);vmax=T.sp[1]*1.08;
   if(u.mad>0){s.wx=(s.wx??rnd(TAU))+rnd(-1.4,1.4)*dt*3;const h=f>0?Math.PI:0;const g=h+Math.sin(s.wx)*1.1;tx=s.x+Math.sin(g)*20;tz=s.z+Math.cos(g)*20;this.trample(s,dt,true)}
   else{tx=s.x+(s.r-.5)*18;tz=-f*(LIM.z+22)}
   if(Math.abs(s.z)>LIM.z+12||Math.abs(s.x)>LIM.x+25){s.gone=1;this.drop(s);u.fled=(u.fled||0)+1;return}
   s.tg=null}
  else{
   const hold=u.order.k==='move'&&!T.ele;const tight=u.form==='testuggine'||u.form==='falange';
   R=T.ele?11:hold?0:T.role==='light'&&!u.contact?2.4:u.contact?(tight?3:6.5):(T.cav?4.5:3.4);
   if(s.tg&&(s.tg.isDead||s.tg.gone||s.tg.u.state==='rout'&&!T.cav))s.tg=null;
   if(s.ac<=0){s.ac=rnd(.25,.5);s.tg=null;if(R>0){let bd=R;this.around(s.x,s.z,R,q=>{if(q.u.side===u.side)return;let d=Math.hypot(q.x-s.x,q.z-s.z)-(q.u.T.ele?1.4:0);if(q.u.state==='rout')d+=2.5;if(d<bd){bd=d;s.tg=q}})}}
   if(T.ele)this.trample(s,dt,false);
   const p=this.slotPos(u,s.slot);tx=p[0];tz=p[1];vmax=Math.max(u.moving*1.3,T.sp[0]*1.15)+.4;
   if(s.tg){const q=s.tg,dx=q.x-s.x,dz=q.z-s.z,D=Math.hypot(dx,dz)||.01,reach=(T.cav?2.3:T.spear?2.15:1.65)+(q.u.T.ele?1.4:q.u.T.cav?.5:0);want=Math.atan2(dx,dz);
    if(!T.ele){if(D<reach){s.inR=true;tx=s.x;tz=s.z;if(s.cd<=0&&!s.thr){s.cd=rnd(1.2,2.1)*(1.35-.35*u.st/100);s.atk=.001;this.melee(s,q)}}
     else{tx=q.x-dx/D*reach*.85;tz=q.z-dz/D*reach*.85;vmax=T.sp[1]*.8}}
    else{s.inR=D<4.5;if(D<9){tx=q.x+dx/D*3;tz=q.z+dz/D*3;vmax=T.sp[1]*.55}}}
  }
  // moto con separazione dai vicini
  let dx=tx-s.x,dz=tz-s.z,D=Math.hypot(dx,dz),v=D<.12?0:Math.min(vmax,D*2.2);
  let ax=D>0?dx/D*v:0,az=D>0?dz/D*v:0;const me=T.ele?1.7:T.cav?.62:u.form==='testuggine'?.36:.44;
  this.around(s.x,s.z,T.ele?0.1:me+.7,q=>{if(q===s)return;const ex=s.x-q.x,ez=s.z-q.z,rr=me+(q.u.T.ele?1.35:q.u.T.cav?.62:.42),d2=ex*ex+ez*ez;if(d2<rr*rr&&d2>1e-5){const d=Math.sqrt(d2),k=(rr-d)/d*(q.u.side===u.side?4:7);ax+=ex*k;az+=ez*k}});
  const sm=1-Math.exp(-dt*(T.cav?4:T.ele?2:8));s.vx=(s.vx||0)+(ax-(s.vx||0))*sm;s.vz=(s.vz||0)+(az-(s.vz||0))*sm;
  s.x+=(s.vx+s.kx)*dt;s.z+=(s.vz+s.kz)*dt;s.kx*=1-Math.min(1,4*dt);s.kz*=1-Math.min(1,4*dt);
  if(s.x>this.limR&&!s.hero)s.x=Math.max(this.limR,s.x-3*dt);
  const sp=Math.hypot(s.vx,s.vz);if(sp>.7&&!s.inR&&(u.state==='rout'||!s.tg||sp>1.4))want=Math.atan2(s.vx,s.vz);else if(!s.tg)want=u.dir;
  s.rot=wrap(s.rot+clamp(wrap(want-s.rot),-dt*(T.ele?1.1:T.cav?3.4:7),dt*(T.ele?1.1:T.cav?3.4:7)));
  const a=T.ele?clamp(sp/2.6,0,1.1):T.cav?clamp(sp/6,0,1.2):clamp(sp/3,0,1.25);s.mv+=(a-s.mv)*Math.min(1,dt*8);s.ph+=dt*(T.ele?sp*1.05:T.cav?2+sp*1.05:sp*2.15)*(sp>.15?1:0);
  // posa dello scudo
  const F=u.form,rk=u.slots[s.slot]?.[2]??1;let g=0;if(!T.cav&&!T.ele&&u.state==='ok'){g=u.contact||F==='falange'||u.shoot?1:u.near?1:0;if(F==='testuggine'&&!s.inR)g=rk===0?1:2;else if(F==='testuggine')g=1}
  s.gd+=(g-s.gd)*Math.min(1,dt*5);
  if(T.spear&&!T.cav){const l=u.contact||F==='falange'||u.running?2:1;s.wp+=(l-s.wp)*Math.min(1,dt*4)}
 }
 melee(s,q){
  const u=s.u,v=q.u,A=u.T,D=v.T;let a=A.att*(.68+.32*u.st/100)*(.8+.2*u.mor/100),d=D.def;
  if(q.hero){this.ev.push({k:'clash',x:q.x,z:q.z});if(Math.random()<.5)this.hurt(q,rnd(.8,1.2),s,s.x,s.z,0);return}
  if(u.side===this.ai)a*=[.62,.82,1.05][this.diff]*this.ease;else d*=1/Math.sqrt(this.ease);
  const rel=Math.cos(Math.atan2(s.x-q.x,s.z-q.z)-v.dir);let fl=1;
  if(!D.ele){if(rel<-.45){fl=2.1;v.flank=2.5}else if(rel<.35){fl=1.45;v.flank=2}}
  if(u.daze>this.t)a*=.5;if(u.side==='cart')a*=1.07;
  if(A.spear&&(D.cav||D.ele))a*=1.9;if(A.cav&&D.spear&&rel>.3)a*=.6;if(A.cav&&D.role==='light')a*=1.6;
  if(u.charge>0)a*=A.cav?2.1:1.35;if(u.form==='cuneo')a*=1.6;if(u.form==='testuggine')a*=.62;if(u.form==='varchi'){a*=.9;d*=.88}
  if(v.form==='cuneo'){if(rel<.35)fl*=1.3;else d*=1.2}if(v.form==='testuggine')d*=1.12;if(v.form==='falange'&&rel>.35)d*=1.35;
  const p=.078*a*fl/d;if(Math.random()<.5)this.ev.push({k:'clash',x:q.x,z:q.z});
  if(Math.random()<p)this.hurt(q,rnd(.35,.8),s,s.x,s.z,0);
 }
 trample(s,dt,mad){s.tr=(s.tr||0)-dt;if(s.tr>0)return;s.tr=.55;const fx=s.x+Math.sin(s.rot)*1.9,fz=s.z+Math.cos(s.rot)*1.9;let hit=0;
  this.around(fx,fz,2.8,q=>{if(q===s||q.u.T.ele||!mad&&q.u.side===s.u.side||hit>4)return;const d=Math.hypot(q.x-fx,q.z-fz);if(d>2.5)return;
   const F=q.u.form,p=F==='varchi'?.05:q.u.T.spear?.18:q.u.T.role==='light'?.16:F==='testuggine'?.4:.3;const e=d||.1;
   if(Math.random()<p*(q.u.side===this.player&&s.u.side===this.ai?[.75,1,1.12][this.diff]:1)*.8){hit++;const k=rnd(3,7);q.kx=(q.x-fx)/e*k+Math.sin(s.rot)*4;q.kz=(q.z-fz)/e*k+Math.cos(s.rot)*4;q.ky=rnd(2,5);this.hurt(q,rnd(.6,1.6),s,s.x,s.z,0)}
   else{const side=((q.x-s.x)*Math.cos(s.rot)-(q.z-s.z)*Math.sin(s.rot))>0?1:-1;q.kx+=side*Math.cos(s.rot)*3.4;q.kz-=side*Math.sin(s.rot)*3.4}});
  if(hit){s.atk=s.atk||.001;this.ev.push({k:'trample',x:fx,z:fz,n:hit})}}
 hurt(q,dmg,by,x,z,shot){
  if(q.isDead||q.gone)return;const u=q.u;
  if(q.hero){const h=q.hero,fr=Math.cos(Math.atan2(x-q.x,z-q.z)-q.rot),big=by&&by.u.T.ele&&!shot;
   if(h.block&&fr>.1&&h.sta>4&&!big){h.sta-=shot?5:9;this.ev.push({k:'hero',w:'block',x:q.x,z:q.z});return}
   h.life-=(big?34:shot?11:13)*Math.min(1.3,dmg+.2)*[.6,.85,1.15][this.diff];h.calm=0;this.ev.push({k:'hero',w:'hurt',a:Math.atan2(x-q.x,z-q.z)});if(h.life>0)return;q.hp=0;h.dead=1;this.falls++;this.ev.push({k:'hero',w:'down'})}
  else q.hp-=dmg;
  if(u.T.ele){u.mor-=dmg*1.3;this.ev.push({k:'hit',x:q.x,z:q.z});if(!u.mad&&q.hp<u.T.hp*.4&&Math.random()<.06){u.mad=16;u.state='rout';u.mor=0;this.ev.push({k:'mad',side:u.side,x:q.x,z:q.z,u})}}
  if(q.hp<=0){q.isDead=true;q.atk=0;const a=Math.atan2(q.x-x,q.z-z);q.kx+=Math.sin(a)*(shot?.6:1.4);q.kz+=Math.cos(a)*(shot?.6:1.4);q.fd=Math.cos(a-q.rot)>0?1:-1;if(q.ky>0)q.y=.05;
   this.dead.push(q);this.drop(q);if(u.T.ele)this.eleK[u.side]++;if(by)by.u.kills++;u.loss++;u.mor-=100/u.n0*(u.state==='ok'?.72:0)*(u.flank?1.25:1);this.ev.push({k:'die',x:q.x,z:q.z,ele:u.T.ele,cav:u.T.cav});
   if(q.lead){this.genDead[u.side]=1;this.ev.push({k:'gen',side:u.side,u});for(const v of this.units)if(v.side===u.side)v.mor-=16;u.lost=1}}
 }
 // ---------- il giocatore in prima persona ----------
 possess(u){let b=null,bs=1e9;const f=this.live(u.side===this.player?this.ai:this.player);for(const s of u.men){const d=u.slots[s.slot]?.[2]*10+Math.abs(u.slots[s.slot]?.[0]||0);if(d<bs){bs=d;b=s}}if(!b)return null;
  const h=b.hero={x:b.x,z:b.z,rot:u.dir,mv:0,life:100,sta:100,calm:9,block:false,follow:true,ix:0,iz:0,run:false,pila:4,cd:0,sw:0,kills:0};b.rot=u.dir;b.tg=null;b.atk=0;u.hero=h;this.hero=b;return b}
 release(){const s=this.hero;if(s){s.u.hero=null;s.u.auto=true;s.hero=null;s.hp=s.isDead?0:s.u.T.hp}this.hero=null}
 stepHero(s,dt){const h=s.hero,c=Math.cos(h.rot),n=Math.sin(h.rot);let l=Math.hypot(h.ix,h.iz),k=l>1?1/l:1;const run=h.run&&h.iz>.3&&!h.block&&h.sta>3,v=(run?5.4:h.block?1.7:3.1);
  // ix a destra, iz in avanti
  const ax=(n*h.iz-c*h.ix)*k*v,az=(c*h.iz+n*h.ix)*k*v,m=1-Math.exp(-dt*9);s.vx=(s.vx||0)+(ax-(s.vx||0))*m;s.vz=(s.vz||0)+(az-(s.vz||0))*m;let px=0,pz=0;
  this.around(s.x,s.z,2.4,q=>{if(q===s)return;const ex=s.x-q.x,ez=s.z-q.z,r=q.u.T.ele?2:q.u.T.cav?1.15:.86,d=Math.hypot(ex,ez)||.01;if(d<r){const p=(r-d)/d;px+=ex*p*9;pz+=ez*p*9;if(q.u.side===s.u.side&&!q.u.T.ele){q.kx-=ex*p*2;q.kz-=ez*p*2}}});
  s.x=clamp(s.x+(s.vx+px+s.kx)*dt,-LIM.x-8,this.limR+2);s.z=clamp(s.z+(s.vz+pz+s.kz)*dt,-LIM.z-8,LIM.z+8);s.kx*=1-Math.min(1,4*dt);s.kz*=1-Math.min(1,4*dt);s.rot=h.rot;s.mv=Math.hypot(s.vx,s.vz)/3;h.mv=s.mv;h.x=s.x;h.z=s.z;s.ph+=dt*s.mv*6;s.inR=false;s.y=0;s.ky=0;
  h.cd-=dt;h.calm+=dt;h.sta=clamp(h.sta+(run?-11:h.block?3:h.cd>0?2:15)*dt,0,100);if(h.calm>4)h.life=Math.min(100,h.life+4*dt);
  if(h.sw>0){h.sw+=dt;if(h.sw>.2&&!h.hit){h.hit=1;this.heroHit(s)}if(h.sw>.52)h.sw=0}}
 heroSwing(){const s=this.hero,h=s&&s.hero;if(!h||s.isDead||h.cd>0||h.sta<6)return false;h.cd=.56;h.sw=.001;h.hit=0;h.sta-=7;h.alt=!h.alt;return true}
 heroHit(s){const h=s.hero;let L=[];this.around(s.x,s.z,4.6,q=>{if(q.u.side===s.u.side)return;const d=Math.hypot(q.x-s.x,q.z-s.z)-(q.u.T.ele?1.8:q.u.T.cav?.7:0),a=Math.cos(Math.atan2(q.x-s.x,q.z-s.z)-h.rot);if(d<2.5&&a>.62)L.push([d-a,q])});L.sort((a,b)=>a[0]-b[0]);
  if(!L.length)return;let i=0;for(const [,q] of L.slice(0,h.alt?1:2)){const fr=Math.cos(Math.atan2(s.x-q.x,s.z-q.z)-q.rot)>.4,shield=!q.u.T.ele&&q.u.T.role!=='light'&&fr&&Math.random()<.3;const a=h.rot;if(!q.u.T.ele){q.kx+=Math.sin(a)*(shield?2.6:3.4);q.kz+=Math.cos(a)*(shield?2.6:3.4);q.cd=Math.max(q.cd,.7)}
   if(shield){this.ev.push({k:'hero',w:'parry',x:q.x,z:q.z});continue}this.hurt(q,q.u.T.ele?1.6:rnd(.6,1.2),s,s.x,s.z,0);i++;if(q.isDead){h.kills++;this.heroK++;h.sta=Math.min(100,h.sta+8);s.u.mor=Math.min(100,s.u.mor+2.5);this.ev.push({k:'hero',w:'kill',x:q.x,z:q.z})}else this.ev.push({k:'hero',w:'hit',x:q.x,z:q.z})}}
 heroThrow(){const s=this.hero,h=s&&s.hero;if(!h||s.isDead||h.pila<=0||h.cd>0)return false;let b=null,bd=1e9;for(const q of this.men){if(q.u.side===s.u.side||q.isDead)continue;const dx=q.x-s.x,dz=q.z-s.z,d=Math.hypot(dx,dz);if(d>38||d<2)continue;const off=Math.abs(wrap(Math.atan2(dx,dz)-h.rot))*d;const w=q.u.T.ele?1.6:1;if(off<1.1*w+d*.07&&d+off*6<bd){bd=d+off*6;b=q}}
  h.pila--;h.cd=.7;h.thr=1;const q=b||{x:s.x+Math.sin(h.rot)*24,z:s.z+Math.cos(h.rot)*24,u:{moving:0,dir:0}};this.shots.push({s,q,x:s.x,z:s.z,y:1.7,h:1.7,t:-.18,bow:0,side:s.u.side,pow:1.6,hero:1});return true}
 drop(s){const u=s.u,m=u.men,i=m.indexOf(s);if(i<0)return;m.splice(i,1);let l=null;for(const q of m)if(!l||q.slot>l.slot)l=q;if(l&&l.slot>s.slot)l.slot=s.slot}
 rout(u){u.state='rout';this.routs[u.side]++;u.mor=Math.min(u.mor,10);this.ev.push({k:'rout',u,side:u.side});
  if(u.T.ele){u.mad=14}
  for(const v of this.units)if(v!==u&&v.side===u.side&&v.state==='ok'&&Math.hypot(v.cx-u.cx,v.cz-u.cz)<26)v.mor-=v.T.role==='reserve'?2:4}
}
root.SIM={Battle,TYPES,STAGES:['trebbia','trasimeno','canne','zama'],SCEN,FORMS,STRATS,LIM};
})(typeof window==='undefined'?globalThis:window);
