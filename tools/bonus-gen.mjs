// Erzeugt geprüfte Bonuslevel-Layouts (lösbar in ≤ 40 Zügen) → src/js/app/15-bonus-layouts.js
import {writeFileSync} from 'node:fs';
import {randomLayout,solve,WALL} from './bonus-solver.mjs';
// Wände zufällig je Layout: 6×6 2–4 · 7×7 3–5 · 8×8 4–6 · 9×9 5–7 (9×9-Bereich ist eine Annahme)
const PARAMS={6:{wmin:2,wmax:4,stones:20,colors:4},7:{wmin:3,wmax:5,stones:25,colors:4},8:{wmin:4,wmax:6,stones:32,colors:4},9:{wmin:5,wmax:7,stones:38,colors:5}};
const PER=12, MAXMOVES=40;
let seed=20261223;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const enc=g=>g.map(t=>t===null?'.':t===WALL?'#':String(t.c)).join('');
const out={};
for(const N of [6,7,8,9]){
  const p=PARAMS[N];out[N]=[];const t0=Date.now();let tries=0;
  while(out[N].length<PER){
    tries++;const walls=p.wmin+Math.floor(rnd()*(p.wmax-p.wmin+1));const g=randomLayout(N,walls,p.stones,p.colors,rnd);if(!g)continue;
    const path=solve(g,N,MAXMOVES,3000);if(!path)continue;
    out[N].push({g:enc(g),s:path.join('')});
    console.error(`N=${N} #${out[N].length} (Versuche ${tries}, ${Math.round((Date.now()-t0)/1000)} s, Zuege ${path.length})`);
  }
}
const js=`// ---------- Bonuslevel-Layouts (generiert mit tools/bonus-gen.mjs – nicht von Hand ändern) ----------
// g: N×N Zeichen, '.' leer · '#' feste Wand · '0'–'4' Farbe · s: Zugfolge (L/R/U/D), mit der alle Steine in ≤ 40 Zügen geräumt sind
const BONUS_LAYOUTS=${JSON.stringify(out)};
`;
writeFileSync('src/js/app/15-bonus-layouts.js',js);
console.error('fertig');
