# Erzeugt nur die Form-Etappen aus shapes.PLAN (Kalibrierung über den Bot). Aufruf: python3 gen_shapes_run.py <T> <outfile>
import sys, json
from multiprocessing import Pool
import gen_ext, shapes
if __name__=='__main__':
    T=int(sys.argv[1]); out=sys.argv[2]
    gen_ext.T=T
    ns=sorted(shapes.PLAN)
    with Pool(2) as p: res=p.map(gen_ext.job,ns)
    res=sorted(res,key=lambda x:x[0])
    json.dump({str(n):L for n,L,tgt in res},open(out,'w'),separators=(',',':'))
    for n,L,tgt in res: print(n,shapes.PLAN[n],'moves',L['moves'],'stars',L['stars'],'unsolved' if L.get('unsolved') else 'ok',L['goals'],flush=True)
