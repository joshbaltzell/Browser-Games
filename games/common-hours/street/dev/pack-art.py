# Cuts all 18 art sheets into atlases and writes src/art.js with the images embedded, because
# WebGL cannot load image files when a page is opened from file://. Uses the cutter from the spike.
import json,re,importlib.util
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image,ImageDraw
here=Path(__file__).resolve().parent; game=here.parents[1]
s=importlib.util.spec_from_file_location('cut',game/'dev/spike-paper-town/pack-art.py'); cut=importlib.util.module_from_spec(s); s.loader.exec_module(cut)
REQ=re.compile(r"^\*\*CO-(\d+) .*?names: `([^`]+)`",re.M)
def run(a): return cut.one(a)
if __name__=='__main__':
    jobs=[(int(n),names.split(',')) for f in(game/'dev/spike-paper-town/art-requests.md',here/'art-requests.md') for n,names in REQ.findall(f.read_text())]
    out={}; new=[]
    with ProcessPoolExecutor(6) as ex:
        for n,r,b,im in ex.map(run,jobs):
            want=len(dict(jobs)[n]); print('sheet',n,len(r),'of',want,len(b)//1024,'KB','' if len(r)==want else 'MISSING')
            out[n]={'w':im.width,'h':im.height,'src':'data:image/webp;base64,'+b,'r':r}
            if n>10:
                im=im.convert('RGBA'); d=ImageDraw.Draw(im)
                for k,(x,y,w,h) in r.items(): d.rectangle((x,y,x+w,y+h),outline=(255,0,0,255),width=3); d.text((x+4,y+4),k,fill=(200,0,0,255),font_size=26)
                new.append(im.resize((900,im.height*900//2048)))
    c=Image.new('RGB',(1820,sum(max(a.height for a in new[i:i+2])+10 for i in range(0,len(new),2))),(110,140,150)); y=0
    for i in range(0,len(new),2):
        for j,a in enumerate(new[i:i+2]): c.paste(a,(j*910,y),a)
        y+=max(a.height for a in new[i:i+2])+10
    c.save(game/'art-src/contact-street.jpg',quality=80); (here.parent/'src/art.js').write_text('export default '+json.dumps(out,separators=(',',':')))
