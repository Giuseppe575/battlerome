// Audio: registrazioni reali (sounds.js) suonate con Web Audio, più pochi rumori sintetici gravi.
(function(){let C=null,out,nb,on=true,last={},el=null,an,buf={},loops={},want={mischia:0,marcia:0},live=[],prev={};
// L'iPhone in silenzioso zittisce Web Audio: un elemento audio muto in ciclo lo fa trattare come musica.
function quiet(){const n=8000,b=new DataView(new ArrayBuffer(44+n)),w=(o,s)=>{for(let i=0;i<s.length;i++)b.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);return URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}))}
function init(){if(!C&&navigator.userActivation&&!navigator.userActivation.isActive)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(!el){el=document.createElement('audio');el.loop=true;el.setAttribute('playsinline','');el.setAttribute('x-webkit-airplay','deny');el.disableRemotePlayback=true;el.preload='auto';el.style.display='none';document.body.append(el);el.src=quiet()}if(el.paused&&on){const p=el.play();p&&p.catch(()=>{})}
 if(C){if(C.state!=='running')C.resume().catch(()=>{});return}const X=window.AudioContext||window.webkitAudioContext;if(!X)return;try{C=new X()}catch(e){return}C.resume&&C.resume().catch(()=>{});
 const cp=C.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;cp.release.value=.18;out=C.createGain();out.gain.value=on?1.25:0;an=C.createAnalyser();out.connect(cp);cp.connect(an);an.connect(C.destination);
 nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;loops={};live=[];for(const k of ['mischia','marcia'])loop(k);samples()}
function loop(k){if(loops[k]||!buf[k]||!buf[k][0])return;const s=C.createBufferSource(),g=C.createGain();s.buffer=buf[k][0];s.loop=true;s.loopStart=.2;s.loopEnd=.2+(k==='mischia'?15:7);g.gain.value=0;s.connect(g);g.connect(out);s.start(0,.2);loops[k]=g;level(k,want[k])}
// riparte da zero: serve quando iOS lascia il contesto 'acceso' ma muto
function rebuild(){if(C){try{C.close()}catch(e){}C=null}last={};if(el){el.pause();el.remove();el=null}init()}
let decoding=false;
function samples(){if(!C||!window.SFX||decoding)return;decoding=true;const dec=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Promise(r=>{const p=C.decodeAudioData(a.buffer,r,()=>r(null));p&&p.catch&&p.catch(()=>{})})};
 (async()=>{for(const k in SFX){buf[k]=[];for(const s of SFX[k]){const b=await dec(s);if(b)buf[k].push(b)}if(k==='mischia'||k==='marcia')loop(k)}window.SFX=null})()}
function level(k,v){want[k]=v;if(loops[k])loops[k].gain.setTargetAtTime(v,C.currentTime,.5)}
// iOS sblocca l'audio solo alla fine del tocco: si riprova a ogni gesto
for(const t of ['touchend','pointerup','click','keydown'])addEventListener(t,()=>{if(!C||C.state!=='running'||el&&el.paused&&on)init()},true);
document.addEventListener('visibilitychange',()=>{if(el&&document.hidden){el.pause();C&&C.suspend().catch(()=>{})}else if(C){C.resume().catch(()=>{});if(on&&el){const p=el.play();p&&p.catch(()=>{})}}});
const gate=(k,t)=>{const n=C.currentTime;if(n-(last[k]??-9)<t)return false;last[k]=n;return true};
// un campione a caso, mai due volte lo stesso di fila; lontano = più ovattato
function smp(k,g,at=0,rate=1,cut=1){const L=buf[k];if(!L||!L.length||g<.012)return;const now=C.currentTime;if(live.length>26){live=live.filter(t=>t>now);if(live.length>26)return}let i=Math.random()*L.length|0;if(i===prev[k])i=(i+1)%L.length;prev[k]=i;const s=C.createBufferSource(),b=C.createBiquadFilter(),a=C.createGain();s.buffer=L[i];s.playbackRate.value=rate*(.92+Math.random()*.16);b.type='lowpass';b.frequency.value=900+cut*cut*13000;a.gain.value=g;s.connect(b);b.connect(a);a.connect(out);live.push(now+at+L[i].duration/s.playbackRate.value);s.start(now+at)}
function noise(f,q,t,g,type='bandpass',f2){const n=C.currentTime,s=C.createBufferSource();s.buffer=nb;const b=C.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,n);if(f2)b.frequency.exponentialRampToValueAtTime(f2,n+t);const a=C.createGain();a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(b);b.connect(a);a.connect(out);s.start(n,Math.random()*1.5,t+.05)}
const r=Math.random,many=(k,n,sp,g,v,rate)=>{for(let i=0;i<n;i++)smp(k,g*(.5+r()*.5),r()*sp,rate,v)};
const P={
 clash:v=>{if(!gate('c',.07))return;r()<.5?smp('spada',.5*v,0,.94,v):smp('scudo',.75*v,0,1,v)},
 parry:v=>{smp('spada',.7*v,0,.95,1);smp('scudo',.6*v)},guard:v=>{smp('scudo',1*v,0,.85);smp('spada',.4*v,.01,.9)},
 block:v=>{if(gate('b',.05))smp('legno',.7*v,0,1,v)},ground:v=>{if(gate('g',.06))smp('terra',.5*v,0,1,v)},flesh:v=>{if(gate('f',.08))smp('carne',.7*v,0,1,v)},
 hit:v=>{smp('carne',1*v);smp('scudo',.35*v,0,.8)},thud:v=>{smp('scudo',.8*v,0,.7);if(gate('ou',.9))smp('grido',.45*v,.03,1.1);noise(180,.8,.16,.6*v,'lowpass',60)},
 swing:v=>{if(gate('sw',.12))smp('fendente',.7*v)},
 die:v=>{if(gate('d',.15))smp('grido',.6*v,0,1,v)},horsedie:v=>{if(gate('hd',.5))smp('cavallomorte',.6*v,0,1,v)},
 cry:(v,s)=>{if(gate('cr',1))many(s==='cart'?'punico':'latino',7,.5,.6*v,1)},
 arrows:v=>{if(gate('a',.25)){many('arco',4,.35,.5*v,v);many('sibilo',6,1.1,.7*v,v)}},pila:v=>{if(gate('p',.25)){many('lancio',5,.4,.7*v,v);many('sibilo',3,.6,.4*v,v,.8)}},
 trample:v=>{if(gate('t',.25)){noise(190,.8,.4,1.2*v,'lowpass',45);smp('scudo',.8*v,0,.65,v)}},
 charge:(v,c)=>{if(gate('ch',.6)){noise(260,.7,.6,.7*v,'lowpass',70);many('scudo',6,.35,.8*v,v,.85);many('grido',2,.4,.4*v,v);if(c){smp('galoppo',.9*v,0,1,v);many('cavallo',2,.5,.5*v,v)}}},
 gallop:v=>{if(gate('ga',.8))smp('galoppo',.6*v,0,1.1,v)},
 eleph:v=>{if(gate('e',2))smp('barrito',.8*v,0,1,v)},elephdie:v=>{smp('barritomorte',.9*v,0,1,v)},
 horn:v=>{if(gate('h',2.5))smp('corno',.75*v,0,1)},
 drum:v=>{if(gate('dr',.1))noise(150,.9,.18,.8*v,'lowpass',60)}};
window.SND={init,samples,play(k,v=1,x){if(!C||!on||C.state!=='running'||v<.03)return;P[k]&&P[k](Math.min(1,v),x)},crowd(v){C&&level('mischia',v)},march(v){C&&level('marcia',v)},rebuild,toggle(){on=!on;if(on)rebuild();else{if(out)out.gain.value=0;el&&el.pause()}return on},get on(){return on},get state(){return C?C.state:'none'},get info(){return Object.keys(buf).map(k=>k+buf[k].length).join(' ')},get level(){if(!an)return 0;const a=new Float32Array(an.fftSize);an.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))}};
})();
