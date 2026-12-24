// Bonus-Layouts: Regel-Nachbau (slide mit festen Wänden, Gruppen ≥3, Kette) + Beam-Search-Löser.
// Grid: Array N*N; null = leer; {c:Farbe 0..5} | WALL.
export const WALL=10;
export function slideLine(cells){            // cells: Array von {c} | null | WALL, in Zugrichtung
  let moved=false;const out=cells.slice();let seg=[];let start=0;
  const flush=(from,to)=>{const tiles=cells.slice(from,to).filter(t=>t&&t!==WALL);
    for(let i=from;i<to;i++){const nt=tiles[i-from]||null;if(out[i]!==nt)moved=true;out[i]=nt}};
  for(let i=0;i<=cells.length;i++){
    if(i===cells.length||cells[i]===WALL){flush(start,i);start=i+1}
  }
  return {out,moved};
}
export function slide(g,N,dir){
  const ng=g.slice();let moved=false;
  for(let line=0;line<N;line++){
    const idxs=[];for(let k=0;k<N;k++){
      const i=dir==='L'?line*N+k:dir==='R'?line*N+(N-1-k):dir==='U'?k*N+line:(N-1-k)*N+line;idxs.push(i)}
    const cells=idxs.map(i=>ng[i]);
    const {out,moved:m}=slideLine(cells);
    if(m)moved=true;
    idxs.forEach((i,k)=>{ng[i]=out[k]});
  }
  return {g:ng,moved};
}
export function groups(g,N){
  const seen=new Uint8Array(N*N);const res=[];
  for(let i=0;i<N*N;i++){
    const t=g[i];if(!t||t===WALL||seen[i])continue;
    const col=t.c;const stack=[i],cells=[];seen[i]=1;
    while(stack.length){const j=stack.pop();cells.push(j);
      const r=Math.floor(j/N),c=j%N;
      for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const nr=r+dr,nc=c+dc;if(nr<0||nc<0||nr>=N||nc>=N)continue;
        const k=nr*N+nc,u=g[k];if(u&&u!==WALL&&!seen[k]&&u.c===col){seen[k]=1;stack.push(k)}}}
    if(cells.length>=3)res.push(cells);
  }
  return res;
}
// Zug: Schieben, dann Gruppen räumen und wieder schieben (wie resolve() im Spiel)
export function playMove(g,N,dir){
  let r=slide(g,N,dir);if(!r.moved)return null;
  let cur=r.g,cleared=0;
  while(true){const gs=groups(cur,N);if(!gs.length)break;
    for(const cells of gs)for(const i of cells){cur[i]=null;cleared++}
    cur=slide(cur,N,dir).g;}
  return {g:cur,cleared};
}
export const remaining=(g)=>g.reduce((a,t)=>a+(t&&t!==WALL?1:0),0);
export function key(g){return g.map(t=>t===null?'.':t===WALL?'#':String(t.c)).join('')}
// Beam-Search: findet eine Zugfolge, die alle Steine in ≤ maxMoves räumt
export function solve(g0,N,maxMoves=40,beam=20000){
  let front=[{g:g0,path:[]}];const seen=new Set([key(g0)]);
  for(let d=0;d<maxMoves;d++){
    const next=[];
    for(const st of front){
      for(const dir of['L','R','U','D']){
        const r=playMove(st.g.map(t=>t&&t!==WALL?{c:t.c}:t),N,dir);if(!r)continue;
        const path=st.path.concat(dir);
        if(remaining(r.g)===0)return path;
        const k=key(r.g);if(seen.has(k))continue;seen.add(k);
        next.push({g:r.g,path,score:remaining(r.g)});
      }
    }
    if(!next.length)return null;
    next.sort((a,b)=>a.score-b.score);
    front=next.slice(0,beam);
  }
  return null;
}
// Test: Zufallslayout erzeugen (ohne fertige Gruppen, jede Farbe ≥3 Steine)
export function randomLayout(N,walls,stones,colors,rnd){
  for(let tries=0;tries<200;tries++){
    const g=Array(N*N).fill(null);
    const cells=[...Array(N*N).keys()];
    for(let i=cells.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
    for(let w=0;w<walls;w++)g[cells[w]]=WALL;
    let placed=0;
    for(let k=walls;k<cells.length&&placed<stones;k++){
      const i=cells[k];const c=Math.floor(rnd()*colors);
      g[i]={c};
      if(groups(g,N).length){g[i]=null;continue}
      placed++;
    }
    if(placed<stones)continue;
    const cnt=Array(colors).fill(0);g.forEach(t=>{if(t&&t!==WALL)cnt[t.c]++});
    if(cnt.some(x=>x>0&&x<3))continue;
    if(cnt.filter(x=>x>0).length<colors)continue;
    return g;
  }
  return null;
}
