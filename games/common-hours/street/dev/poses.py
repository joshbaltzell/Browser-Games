# Writes src/poses.js: where the feet are in each of the newer cutouts, and what people say with a surprise.
# A wide prop moves the middle of a picture, so without this a person would jump sideways when the picture changes.
# Run it again after pack-art.py: python3 dev/poses.py [path/to/eggs.md]
import io,json,re,base64,sys
from pathlib import Path
import numpy as np
from PIL import Image
here=Path(__file__).resolve().parents[1]; text=(here/'src/art.js').read_text(); art=json.loads(text[text.index('{'):text.rindex('}')+1])
foot={}; tall={}
for n,s in art.items():
    names=[k for k in s['r'] if re.search(r'-(stand|step|wave|carry|act|egg1|egg2)$',k)]
    if not names: continue
    a=np.array(Image.open(io.BytesIO(base64.b64decode(s['src'].split(',')[1]))).convert('RGBA'))[...,3]>128
    for k in names:
        x,y,w,h=s['r'][k]; xs=np.nonzero(a[y+int(h*.92):y+h,x:x+w])[1]; foot[k]=xs.mean()-w/2; tall[k]=h
feet={k:round((foot[(b:=k.rsplit('-',1)[0])+'-stand']-v)/tall[b+'-stand'],3) for k,v in foot.items() if not k.endswith('-stand')}
# The words in poses.js have been edited since eggs.md was written, so they are kept. The file only fills in a surprise with no words yet.
old=(here/'src/poses.js').read_text(); say=json.loads(old[old.index('SAYS=')+5:].strip().rstrip(';')); who=None
for l in (Path(sys.argv[1]).read_text() if len(sys.argv)>1 else '').splitlines():
    if l.startswith('## '): who=l[3:].strip()
    m=re.match(r'- (egg[12]): .*"([^"]+)"$',l)
    if m: say.setdefault(f'{who}-{m[1]}',m[2].replace("'",'’'))
out='// Made by dev/poses.py. FEET: how far to move a picture so the feet stay put, as a share of the standing height. SAYS: the line for each surprise.\n'
out+='export const FEET='+json.dumps(feet,separators=(',',':'))+';\nexport const SAYS='+json.dumps(say,ensure_ascii=False,indent=0)+';\n'
(here/'src/poses.js').write_text(out); print(len(feet),len(say),max(feet.items(),key=lambda q:abs(q[1])))
