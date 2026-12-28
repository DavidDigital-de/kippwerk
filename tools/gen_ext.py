# Etappen 101–250: Ziele/Felder wie gen.gen (Schwierigkeit gedeckelt), abwechselnd normal und mit festen Wänden
# Kalibrierung über den Bot (calib.first_done) auf die Ziel-Kurve target2(n). Ausgabe: levels_ext.json
import json, random, sys
from multiprocessing import Pool
import gen, calib
calib.H=90
WALLP=[
 [[1,2],[2,2],[3,3],[4,3]],
 [[2,1],[2,2],[3,3],[3,4]],
 [[1,1],[1,4],[4,1],[4,4]],
 [[2,2],[2,3],[3,2],[3,3]],
 [[1,3],[2,3],[3,1],[4,1]],
 [[2,1],[2,4],[3,1],[3,4]],
]
def target2(n):
    if n<=250:
        base=0.36-0.18*((n-100)/150)**0.9       # v2: 36 % bei 101 -> 18 % bei 250 (Erfolg beim ersten Versuch; meist 2.-3. Versuch)
        floor=0.15
    else:
        base=0.15-0.12*((n-250)/750)            # v3: 15 % bei 251 -> 3 % bei 1000
        floor=0.02
    if n%10==0: base-=0.06                    # Boss
    elif n%10==1: base+=0.03                  # Verschnaufpause
    if n>250 and n%4==1: base+=0.10           # leichtere Etappe zwischendurch
    return max(floor,min(0.99,base))
gen.target=target2
def make(n):
    import shapes
    if n in shapes.PLAN:                     # Form-Etappe (10×10)
        return gen.gen_shape(n,random.Random(n*31337),shapes.PLAN[n])
    L=gen.gen(100,random.Random(n*31337))   # Obergrenze der Schwierigkeit wie bei Etappe 100
    L['goals']=[g for g in L['goals']]
    if n%2==0:                               # Wand-Etappe
        L['walls']=WALLP[(n//2)%len(WALLP)]
        L.pop('rocks',None)
        L['goals']=[g for g in L['goals'] if g['t']!='rocks'] or [{'t':'score','n':900}]
    return L
def job(n):
    L=make(n)
    return gen.calibrate((n,L,T))
T=int(sys.argv[1]) if len(sys.argv)>1 else 60
if __name__=='__main__':
    ns=list(range(101,251)) if len(sys.argv)<3 else list(range(int(sys.argv[2]),int(sys.argv[3])+1))
    pname=(sys.argv[4] if len(sys.argv)>4 else 'levels_ext.json')+'.partial.jsonl'
    import os
    res=[]                                 # bereits fertige Etappen aus der Teildatei übernehmen (Fortsetzen nach Abbruch)
    if os.path.exists(pname):
        for line in open(pname,encoding='utf-8'):
            if line.strip():
                d=json.loads(line); res.append((d['n'],d['L'],d['tgt']))
    done={r[0] for r in res}
    ns=[n for n in ns if n not in done]
    print('fertig:',len(done),'offen:',len(ns),flush=True)
    jl=open(pname,'a',encoding='utf-8')
    with Pool(2) as p:
        for r in p.imap(job,ns):          # nach jeder Etappe speichern, damit ein Abbruch nichts verliert
            res.append(r); n,L,tgt=r
            jl.write(json.dumps({'n':n,'L':L,'tgt':tgt},separators=(',',':'))+'\n'); jl.flush()
    out=[]
    for n,L,tgt in sorted(res,key=lambda x:x[0]):
        out.append(L); print(n,f"Ziel {tgt*100:3.0f}%",L['moves'],L['stars'],L['colors'],L['spawn'],'W' if 'walls' in L else '-',L['goals'],flush=True)
    outname=sys.argv[4] if len(sys.argv)>4 else 'levels_ext.json'
    json.dump(out,open(outname,'w'),separators=(',',':'))
