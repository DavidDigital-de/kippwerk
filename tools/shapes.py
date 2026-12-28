# 10×10-Formen für Etappen und Endlos. Muss mit SHAPES in src/js/app/13-reminder.js übereinstimmen.
# 'X' = spielbares Feld, '.' = außerhalb der Form (VOID)
import sim
ROWS={
 'herz':['.XX.XX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'],
 'dreieck':[ ''.join('X' if c>=(7-(r+1))//2 and c<(7-(r+1))//2+r+1 else '.' for c in range(7)) for r in range(7)],
 'kreis7':['..XXX..','.XXXXX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..'],
 'apfel':['...X...','.XX.XX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..'],
 'haus':['....XX....','...XXXX...','..XXXXXX..','.XXXXXXXX.','XXXXXXXXXX','XXXXXXXXXX','XXXX..XXXX','XXXX..XXXX','XXXX..XXXX','XXXX..XXXX'],
 'raute':['....XX....','...XXXX...','..XXXXXX..','.XXXXXXXX.','XXXXXXXXXX','XXXXXXXXXX','.XXXXXXXX.','..XXXXXX..','...XXXX...','....XX....'],
 'kreis10':['...XXXX...','..XXXXXX..','.XXXXXXXX.','.XXXXXXXX.','XXXXXXXXXX','XXXXXXXXXX','.XXXXXXXX.','.XXXXXXXX.','..XXXXXX..','...XXXX...'],
 'pilz':['..XXXXXX..','.XXXXXXXX.','XXXXXXXXXX','XXXXXXXXXX','XXXXXXXXXX','....XX....','...XXXX...','...XXXX...','...XXXX...','..XXXXXX..'],
 'sanduhr':['XXXXXXXXXX','.XXXXXXXX.','..XXXXXX..','...XXXX...','....XX....','....XX....','...XXXX...','..XXXXXX..','.XXXXXXXX.','XXXXXXXXXX'],
}
WALLS=(4,6)   # feste Wände pro 10×10-Form
WALLS7=(2,4)  # feste Wände pro 7×7-Form
PLAN={100:'herz',200:'dreieck',300:'haus',400:'raute',500:'kreis10',600:'pilz',700:'sanduhr',800:'kreis7',900:'apfel'}   # Etappe -> Formschlüssel
def walls_for(n):
    return WALLS7 if n==7 else WALLS
def mask(key):
    rows=ROWS[key]; n=len(rows)
    return n,[rows[i//n][i%n]=='X' for i in range(n*n)]
def use(L):
    """Setzt Brettgröße und Maske der Simulation für das Level L (Form oder Standard 6×6)."""
    k=L.get('shape')
    if k: n,m=mask(k); sim.set_board(n,m)
    else: sim.set_board(6,None)
