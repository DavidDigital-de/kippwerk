# Erzeugt die Form-Etappen 100, 200, 800, 900 (7×7-Formen) neu. Aufruf: python3 gen_shapes_add.py <outfile>
import sys, json
from multiprocessing import Pool
_OUT=sys.argv[1]; sys.argv=[sys.argv[0]]   # gen_ext liest sys.argv beim Import
import gen_ext, shapes
if __name__=='__main__':
    out=_OUT
    ns=[100,200,800,900]
    with Pool(2) as p: res=p.map(gen_ext.job,ns)
    res=sorted(res,key=lambda x:x[0])
    json.dump({str(n):L for n,L,tgt in res},open(out,'w'),separators=(',',':'))
    for n,L,tgt in res: print(n,shapes.PLAN[n],'moves',L['moves'],'stars',L['stars'],'unsolved' if L.get('unsolved') else 'ok',L['goals'],flush=True)
