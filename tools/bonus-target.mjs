// Ziel-Punkte für Wochen-Bonuslevel: Beam-Suche nach maximaler Punktzahl in 40 Zügen.
// Punkte wie im Spiel: pro Gruppe Größe²·10·Kette (Kette zählt pro Kaskadenschritt hoch).
import {readFileSync} from 'node:fs';
import {slide,groups,WALL,key} from './bonus-solver.mjs';

const src=readFileSync(new URL('../src/js/app/15-bonus-layouts.js',import.meta.url),'utf8');
const BL=new Function(src+';return BONUS_LAYOUTS;')();

function toBoard(g,N){return [...g].map(ch=>ch==='.'?null:ch==='#'?WALL:{c:+ch})}
function step(g,N,dir){
  let r=slide(g,N,dir);if(!r.moved)return null;
  let cur=r.g,pts=0,chain=0;
  while(true){const gs=groups(cur,N);if(!gs.length)break;
    chain++;
    for(const cells of gs){pts+=cells.length*cells.length*10*chain;for(const i of cells)cur[i]=null}
    cur=slide(cur,N,dir).g;}
  return{g:cur,pts};
}
function best(L,N,moves=40,beam=2000){
  let states=[{g:toBoard(L.g,N),score:0}];
  let bestScore=0;
  for(let m=0;m<moves;m++){
    const next=new Map();
    for(const s of states)for(const d of 'LRUD'){
      const r=step(s.g,N,d);if(!r)continue;
      const k=key(r.g);const sc=s.score+r.pts;
      const old=next.get(k);if(!old||old.score<sc)next.set(k,{g:r.g,score:sc});
    }
    if(!next.size)break;
    states=[...next.values()].sort((a,b)=>b.score-a.score).slice(0,beam);
    bestScore=Math.max(bestScore,states[0].score);
  }
  return bestScore;
}
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
const out={};
for(const N of [6,7,8,9]){
  const res=BL[N].map(L=>best(L,N));
  out[N]={best:res,median:med(res),min:Math.min(...res),max:Math.max(...res)};
  console.log(N+'x'+N,JSON.stringify(out[N]));
}
