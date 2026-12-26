// Campagna di Annibale: regole pure, senza grafica.
(function(root){
const {TYPES}=root.SIM,r=(t,n,xp=0)=>({t,n:n??TYPES[t].n,xp}),rep=(t,q)=>Array.from({length:q},()=>r(t));
const START=()=>[...rep('elefanti',1),...rep('mercenari',3),...rep('libici',3),...rep('veterani',1),...rep('arcieri',2),...rep('numidi',3),r('annibale')];
const RW={
 reclute:{n:'Nuove leve',d:'Tutti i reparti tornano almeno al 90% degli uomini.',ic:'sword',f:a=>a.forEach(u=>{const N=TYPES[u.t].n,k=Math.ceil(N*.9);if(u.n<k&&u.t!=='elefanti'){if(k-u.n>N*.5)u.xp=Math.max(0,u.xp-1);u.n=k}})},
 galli:{n:'Alleati galli',d:'Due reparti di Mercenari si uniscono all’esercito.',ic:'sword',f:a=>a.push(...rep('mercenari',2))},
 numidi:{n:'Cavalieri numidi',d:'Due reparti di Numidi per girare alle spalle del nemico.',ic:'horse',f:a=>a.push(...rep('numidi',2))},
 libici:{n:'Lancieri libici',d:'Due reparti di Fanti libici, solidi contro la cavalleria.',ic:'spear',f:a=>a.push(...rep('libici',2))},
 armi:{n:'Armi romane',d:'I tuoi equipaggiano le armature catturate: tutta la fanteria sale di un grado.',ic:'eagle',f:a=>a.forEach(u=>{if(!TYPES[u.t].cav&&!TYPES[u.t].ele)u.xp=Math.min(3,u.xp+1)})},
 elefanti:{n:'Altri elefanti',d:'Cartagine ti manda un branco in più.',ic:'eleph',f:a=>a.unshift(...rep('elefanti',1))}};
const ST=[
 {scen:'trebbia',when:'Dicembre 218 a.C.',intro:'Hai valicato le Alpi e perso molti uomini nella neve. Oltre il fiume Trebbia ti aspetta il console Sempronio, che ha fretta di vincere prima che scada il suo mandato.',tip:'Hai più cavalleria di lui: usala per colpire ai fianchi.',win:'Sempronio è in fuga. L’inverno però è durissimo: gli elefanti non sopravvivono al gelo.',rw:['reclute','galli','numidi'],after:a=>a.filter(u=>u.t!=='elefanti'),enemy:{astati:3,principi:3,triari:1,veliti:2,equiti:2,scipione:1}},
 {scen:'trasimeno',when:'Giugno 217 a.C.',intro:'Il console Flaminio ti insegue senza mandare esploratori. All’alba la nebbia copre il lago e la sua colonna si infila nella stretta tra l’acqua e le colline, proprio sotto i tuoi uomini.',tip:'All’inizio i Romani sono sorpresi e reagiscono tardi: attacca subito, prima che si schierino.',win:'Flaminio è caduto e la sua colonna non esiste più. Arrivano volontari e rinforzi: un reparto di Mercenari, uno di Fanti libici e uno di Numidi si uniscono a te.',after:a=>[...a,...rep('mercenari',1),...rep('libici',1),...rep('numidi',1)],rw:['armi','libici','reclute'],ease:.9,enemy:{astati:4,principi:2,triari:1,veliti:1,equiti:1,scipione:1}},
 {scen:'canne',when:'2 agosto 216 a.C.',intro:'Roma manda il più grande esercito che abbia mai messo in campo. I consoli Varrone e Paolo contano sul numero: schierano una massa di fanteria e coprono male le ali.',tip:'Prova il doppio accerchiamento: il centro cede piano, le ali e i cavalli chiudono la trappola.',win:'È la peggiore sconfitta della storia di Roma. Ma la città non si arrende e la guerra andrà avanti ancora per anni. Intanto i feriti guariscono e i reparti si ricompongono.',after:a=>a.map(u=>({...u,n:Math.max(u.n,Math.ceil(TYPES[u.t].n*.75))})),rw:['reclute','numidi','elefanti'],ease:.76,enemy:{astati:5,principi:3,triari:1,veliti:2,equiti:1,scipione:1}},
 {scen:'zama',when:'Ottobre 202 a.C.',intro:'Quattordici anni dopo Canne, Scipione è sbarcato in Africa e Cartagine ti richiama in patria. Ha studiato le tue battaglie e questa volta i cavalieri migliori sono i suoi. Qui la storia dice che hai perso.',tip:'Gli elefanti sono con te, ma Scipione apre varchi per farli passare. Tieni d’occhio la sua cavalleria.',win:'Scipione è sconfitto. Cartagine è salva e la storia del Mediterraneo prende un’altra strada.',rw:[],pre:a=>[...rep('elefanti',2),...a],ease:.86,enemy:{astati:3,principi:3,triari:2,veliti:2,equiti:2,scipione:1}}];
const RANK=['Nuovi','Esperti','Veterani','Leggendari'];
// sopravvissuti, fuggiti che rientrano e feriti curati; chi si è battuto sale di grado
function aftermath(B,stage){const L=[];for(const u of B.units){if(u.side!==B.player)continue;const N=u.T.n;if(u.T.gen){L.push(r(u.type,N,0));continue}const alive=u.men.length+(u.fled||0),n=Math.min(u.start,Math.round(alive+(u.T.ele?0:u.loss*.35)));if(n<N*.2){continue}L.push({t:u.type,n,xp:Math.min(3,u.xp+(u.kills>=(u.T.role==='light'?5:9)?1:0))})}
 const s=ST[stage];return s.after?s.after(L):L}
const reward=(a,k)=>{const b=a.map(u=>({...u}));RW[k].f(b);const o=['elefanti','mercenari','libici','veterani','arcieri','numidi','annibale'];return b.sort((x,y)=>o.indexOf(x.t)-o.indexOf(y.t)||y.xp-x.xp)};
const fresh=()=>({v:1,stage:0,army:START(),pend:false,kills:0,time:0,tries:0,done:false});
const armyFor=c=>{const s=ST[c.stage];return s.pre?s.pre(c.army):c.army};
root.CAMP={ST,RW,RANK,fresh,aftermath,reward,armyFor};
})(typeof window==='undefined'?globalThis:window);
