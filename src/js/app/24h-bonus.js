// ---------- Wochen-Bonuslevel (ab dem zweiten Monat, einmal pro Woche) ----------
// Feste Layouts aus 15-bonus-layouts.js. Größe wächst über den Monat (Woche 1 = 6×6 … Woche 4 = 9×9),
// 40 Züge, keine Nachschub-Steine, feste Wände. Kein Eintrag in die Bestenlisten.
// Belohnungen rotieren: Woche 1 Titel · Woche 2 Abzeichen · Woche 3 Extraleben · Woche 4 Design.
const BONUS_MOVES=40;
const BONUS_LV={goals:[],moves:BONUS_MOVES,stars:[0,0]};
const BonusStore=(()=>{const K='kippwerk_bonus';
  const load=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&typeof o==='object')return{done:o.done&&typeof o.done==='object'?o.done:{},got:Array.isArray(o.got)?o.got:[],wins:+o.wins||0}}catch(e){}return{done:{},got:[],wins:0}};
  let S=load();const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
  return{done:k=>S.done[k]||null,
    mark(k,res){S.done[k]=res;if(res==='won')S.wins++;save()},
    has:x=>S.got.includes(x),
    grant(x){if(!S.got.includes(x)){S.got.push(x);save()}},
    wins:()=>S.wins}})();
// Aktuelle Bonuswoche: null, solange nicht im zweiten Monat; done = 'won' | 'lost' | null
function bonusWeek(){const wk=Login.week();if(!wk||wk.m<1)return null;const key=wk.m+'-'+wk.w;return{...wk,key,done:BonusStore.done(key)}}
const bonusN=()=>{const wk=bonusWeek();return 6+(wk?wk.w:0)};
function bonusLayout(){const wk=bonusWeek(),list=BONUS_LAYOUTS[bonusN()];return list[((wk?wk.m:2)-1)%list.length]}
function placeBonus(){const L=bonusLayout();nextQ=[];fillQueue();LV=BONUS_LV;
  for(let i=0;i<N*N;i++){const ch=L.g[i];if(ch==='.')continue;
    const r=Math.floor(i/N),c=i%N;
    grid[i]=ch==='#'?{id:++tileId,color:WALL,r,c}:{id:++tileId,color:+ch,r,c}}}
function bonusReward(w){
  if(w===0){BonusStore.grant('raetselfuchs');return '🏷 '+I18N.tr('Titel')+' „'+I18N.tr('Rätselfuchs')+'“'}
  if(w===1){try{Badges.earn('knacker')}catch(e){}return '🧩 '+I18N.tr('Abzeichen')+' „Bonus-Knacker“'}
  if(w===2){const a=Math.min(2,Math.max(0,9-lives));lives+=a;saveLives();return '❤ '+I18N.tr('Extraleben')+' ×'+a}
  // Woche 4: neues Design „Rätselnacht“ (in den Einstellungen wählbar)
  BonusStore.grant('design:ratsel');try{Unlocks.check()}catch(e){}
  return '🎨 '+I18N.tr('Design')+' „'+I18N.tr('Rätselnacht')+'“'}
function bonusEnd(won,reason){
  const wk=bonusWeek();if(!wk)return;
  over=true;busy=false;started=false;
  BonusStore.mark(wk.key,won?'won':'lost');
  const left=movesLeft;
  const rew=won?bonusReward(wk.w):'';
  LV=BONUS_LV;
  if(won){sfx.level();haptic('win');try{Fly.react('win')}catch(e){}}
  else{sfx.over();try{Fly.react('over')}catch(e){}}
  setTimeout(()=>showLvl({kicker:won?'GESCHAFFT!':'LEIDER NICHT',title:'WOCHE '+(wk.w+1)+' · BONUS',stars:null,goalsProg:false,
    text:won?`40 Züge überlebt · ${rew}`:`Das Feld ist voll nach ${40-left} Zügen mit ${score} Punkten. Das Bonuslevel gibt es nächste Woche wieder.`,
    main:'ZUM MENÜ',mainFn:()=>showMenu(),retry:false,map:false}),400);
}
// Wochen-Bonus steht nur in der Serienübersicht (🔥), nicht im Hauptmenü
function renderBonusCard(){const card=$('stkBonusCard');if(!card)return;const wk=bonusWeek();
  if(!wk){card.style.display='none';return}
  card.style.display='';const sz=6+wk.w,b=$('stkBonus');
  $('stkBonusTxt').textContent=`Woche ${wk.w+1} · ${sz}×${sz} mit Wänden · ${BONUS_MOVES} Züge überleben. Nachschub wie im Endlos-Modus.`;
  if(wk.done){b.textContent='🔒 Diese Woche '+(wk.done==='won'?'geschafft':'vorbei')+' – nächste Woche wieder';b.disabled=true}
  else{b.textContent='🧩 WOCHEN-BONUS SPIELEN';b.disabled=false}}
$('stkBonus').onclick=()=>{const wk=bonusWeek();if(!wk||wk.done)return;closeStreak();start('bonus')};
