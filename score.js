// Punteggio, gradi, medaglie e sfide: regole pure, senza grafica.
(function(root){
const clamp=(v,a,b)=>v<a?a:v>b?b:v,MUL=[.7,1,1.4];
const RANKS=[['Recluta',0],['Legionario',8000],['Centurione',30000],['Tribuno',75000],['Legato',150000],['Console',300000],['Trionfatore',600000]];
const W=u=>u.T.ele?6:1;
function rate(B,diff){const me=B.player,win=B.over&&B.over.win===me,own=B.units.filter(u=>u.side===me),foe=B.units.filter(u=>u.side!==me),sum=(l,f)=>l.reduce((a,u)=>a+f(u)*W(u),0);
 const s0=sum(own,u=>u.start),e0=sum(foe,u=>u.start),saved=clamp((s0-sum(own,u=>u.loss))/s0,0,1),killed=sum(foe,u=>u.loss);
 const rows=[];const add=(n,p)=>{p=Math.round(p);if(p)rows.push([n,p])};
 if(win)add('Vittoria',3000);add('Nemici abbattuti',killed*8);add('Uomini salvati',(win?3000:600)*saved);if(win)add('Rapidità',clamp(1500-Math.max(0,B.t-60)*6,0,1500));add('In prima persona',Math.min(B.heroK,60)*60);
 const f=clamp(Math.sqrt(e0/s0),.75,1.3),base=rows.reduce((a,r)=>a+r[1],0),pts=Math.round(base*MUL[diff]*f/10)*10;
 const crowns=!win?0:saved>=.68?3:saved>=.55?2:1;
 return {win,pts,rows,base,mul:MUL[diff],force:f,saved,killed,crowns,t:B.t,hk:B.heroK,falls:B.falls}}
const M=(id,n,d,f)=>({id,n,d,f});
const MED=[
 M('prima','Prima vittoria','Vinci una battaglia',c=>c.r.win),
 M('perfetto','Tre corone','Vinci con tre corone d’alloro',c=>c.r.crowns===3),
 M('saldi','Nessuno fugge','Vinci senza che un tuo reparto si dia alla fuga',c=>c.r.win&&!c.B.routs[c.B.player]),
 M('fulmine','Fulmine di guerra','Vinci in meno di un minuto e mezzo',c=>c.r.win&&c.B.t<90),
 M('console','Mano ferma','Vinci a livello Console',c=>c.r.win&&c.diff===2),
 M('stratega','Stratega','Vinci usando almeno tre strategie diverse',c=>c.r.win&&c.B.used[c.B.player].length>=3),
 M('muro','Muro di scudi','Vinci usando solo la Difesa serrata',c=>c.r.win&&c.B.used[c.B.player].join()==='difesa'),
 M('capo','Senza guida','Vinci dopo aver abbattuto il comandante nemico',c=>c.r.win&&c.B.genDead[c.B.ai]),
 M('elefanti','Domatore di elefanti','Abbatti quattro elefanti in una battaglia',c=>c.B.eleK[c.B.ai]>=4),
 M('gladio','Gladiatore','Abbatti 10 nemici in prima persona',c=>c.r.hk>=10),
 M('eroe','Eroe della legione','Abbatti 20 nemici in prima persona',c=>c.r.hk>=20),
 M('immortale','Immortale','Abbatti 8 nemici in prima persona senza mai cadere, e vinci',c=>c.r.win&&c.r.hk>=8&&!c.r.falls),
 M('canne','La trappola di Canne','Con Annibale, vinci a Canne usando l’accerchiamento',c=>c.r.win&&c.scen==='canne'&&c.B.player==='cart'&&c.B.used.cart.includes('canne')),
 M('trasimeno','Agguato nella nebbia','Con Annibale, vinci al Trasimeno in meno di due minuti e mezzo',c=>c.r.win&&c.scen==='trasimeno'&&c.B.player==='cart'&&c.B.t<150),
 M('varchi','La lezione di Zama','Con Roma, vinci a Zama aprendo i varchi',c=>c.r.win&&c.scen==='zama'&&c.B.player==='roma'&&c.B.used.roma.includes('varchi')),
 M('storia','Storia riscritta','Con Annibale, vinci a Zama',c=>c.r.win&&c.scen==='zama'&&c.B.player==='cart'),
 M('quattro','Padrone del campo','Vinci in tutte e quattro le battaglie singole',c=>['zama','canne','trasimeno','trebbia'].every(k=>c.p.won[k])),
 M('annibale','Campagna di Annibale','Completa la campagna di Annibale',c=>c.done.annibale),
 M('scipione','L’Africano','Completa la campagna di Scipione',c=>c.done.scipione),
 M('sfida','Guanto raccolto','Batti il punteggio di un amico',c=>c.beat),
 M('castra','Castra Romana','Guarda tutta la costruzione dell’accampamento',c=>c.p.castra),
 M('veterano','Veterano','Combatti 25 battaglie',c=>c.p.games>=25)];
const fresh=()=>({v:1,xp:0,games:0,wins:0,hk:0,med:{},best:{},won:{},name:'',castra:0});
const rank=xp=>{let i=0;while(i<RANKS.length-1&&xp>=RANKS[i+1][1])i++;const a=RANKS[i][1],n=RANKS[i+1];return {i,n:RANKS[i][0],next:n?n[0]:null,left:n?n[1]-xp:0,k:n?(xp-a)/(n[1]-a):1}};
const award=(p,c)=>MED.filter(m=>!p.med[m.id]&&m.f(c)).map(m=>{p.med[m.id]=1;return m});
// sfida nel link: #sfida-zama-roma-1-8450-Giuseppe
const nick=s=>String(s||'').normalize('NFD').replace(/[^A-Za-z0-9]/g,'').slice(0,14);
const encode=c=>`sfida-${c.scen}-${c.player}-${c.diff}-${c.pts}-${nick(c.name)||'Amico'}`;
const decode=(h,S)=>{const m=/^#?sfida-([a-z]+)-(roma|cart)-([012])-(\d{1,5})-([A-Za-z0-9]{1,14})$/.exec(h||'');return m&&S[m[1]]&&!S[m[1]].hid?{scen:m[1],player:m[2],diff:+m[3],pts:+m[4],name:m[5]}:null};
root.SCORE={rate,MED,RANKS,rank,fresh,award,nick,encode,decode};
})(typeof window==='undefined'?globalThis:window);
