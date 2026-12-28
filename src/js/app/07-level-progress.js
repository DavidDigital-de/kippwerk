// ---------- Level-Fortschritt ----------
function loadLP(){try{const d=JSON.parse(localStorage.getItem('kippwerk_levels')||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch(e){return{}}}
let LP=loadLP();
function saveLP(){try{localStorage.setItem('kippwerk_levels',JSON.stringify(LP))}catch(e){}}
// Etappen-Bezeichnung: Welt-Etappe, z. B. Level 13 → „2-3“
const stg=n=>String(n);   // fortlaufende Etappennummer
const WORLD_STARS=18;   // Sterne, die man in einer Welt braucht, um die nächste zu öffnen
const worldStars=w=>{let a=0;for(let n=w*10+1;n<=w*10+10;n++)a+=LP[n]||0;return a};
// Erste nicht bestandene Etappe. Eine Etappe gilt ab 1 Stern als bestanden; am Welt-Ende stoppt die Kette, bis genug Sterne da sind.
const unlocked=()=>{let n=1;while(n<LEVELS.length){if(!LP[n])return n;if(n%10===0&&worldStars(n/10-1)<WORLD_STARS)return n;n++}return LEVELS.length};
const totalStars=()=>Object.values(LP).reduce((a,b)=>a+b,0);
// Belohnungsleiste: Meilensteine (Sterne) – Belohnung je Meilenstein wird noch festgelegt
const REWARD_MARKS=[300,600,1000,1500,2000,2500,3000];
function renderRewardBar(){const el=document.getElementById('rewardBar');if(!el)return;
  const st=totalStars(),max=REWARD_MARKS[REWARD_MARKS.length-1];
  document.getElementById('rbStars').textContent=st.toLocaleString(LOC());
  const nx=REWARD_MARKS.find(m=>m>st);
  document.getElementById('rbNext').textContent=nx?`Nächste Belohnung bei ${nx}`:'Alle Belohnungen erreicht';
  document.getElementById('rbFill').style.width=Math.min(100,st/max*100)+'%';
  document.getElementById('rbMarks').innerHTML=REWARD_MARKS.map(m=>`<span class="rb-m${st>=m?' on':''}" style="left:${m/max*100}%">${m>=1000?(m/1000)+'k':m}</span>`).join('');
  el.hidden=false}
