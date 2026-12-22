# Cuts art-src sheets into atlases and writes src/art.js with embedded images,
# because WebGL cannot load image files when a page is opened from file://. THROWAWAY SPIKE.
import sys,re,io,base64,json,importlib.util
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image,ImageDraw
here=Path(__file__).resolve().parent; repo=here.parents[3]; src=repo/'games/common-hours/art-src'
sp=importlib.util.spec_from_file_location('ss',repo/'tools/sprite-slice.py'); ss=importlib.util.module_from_spec(sp); sp.loader.exec_module(ss)
REQ=re.compile(r"^\*\*CO-(\d+) .*?names: `([^`]+)`",re.M)
def one(a):
    n,names=a; im=ss.load(str(src/f'sheet-{n}.png')); im.putalpha(im.getchannel('A').point(lambda v:0 if v<110 else min(255,(v-110)*2)))
    import numpy as np
    from scipy import ndimage as nd
    A=np.array(im); al=A[...,3]
    if n==3: al[540:1000,1271:1275]=0      # Dot's pan touches her next pose
    lab,k=nd.label(al>128); area=nd.sum(al>128,lab,range(1,k+1)); box=nd.find_objects(lab)
    order=sorted(range(k),key=lambda i:-area[i]); big=order[:len(names)]; own={i:[i] for i in big}
    B=lambda i:(box[i][1].start,box[i][0].start,box[i][1].stop,box[i][0].stop)
    for i in order[len(names):]:           # loose bits (sweat drops, oranges) join the nearest figure
        if area[i]<40: continue
        c=B(i); own[min(big,key=lambda j:max(B(j)[0]-c[2],c[0]-B(j)[2],0)+max(B(j)[1]-c[3],c[1]-B(j)[3],0))].append(i)
    print(n,'smallest figure',int(area[big[-1]]))
    rows=[]                                # reading order, by the bottom edge of each figure
    for i in sorted(big,key=lambda i:B(i)[3]):
        if rows and B(i)[3]-B(rows[-1][0])[3]<130: rows[-1].append(i)
        else: rows.append([i])
    seq=[i for r in rows for i in sorted(r,key=lambda i:B(i)[0])]
    rects={}; out=Image.new('RGBA',(2048,1536),(250,244,230,0)); x=y=8; rowh=0
    for name,i in zip(names,seq):
        bs=[B(j) for j in own[i]]; x0,y0,x1,y1=max(0,min(q[0] for q in bs)-3),max(0,min(q[1] for q in bs)-3),max(q[2] for q in bs)+3,max(q[3] for q in bs)+3
        m=nd.binary_dilation(np.isin(lab[y0:y1,x0:x1],[j+1 for j in own[i]]),iterations=2)
        c=A[y0:y1,x0:x1].copy(); c[...,3]=np.where(m,al[y0:y1,x0:x1],0); c[c[...,3]==0]=(250,244,230,0)
        h,w=c.shape[:2]
        if x+w+8>2048: x=8; y+=rowh+16; rowh=0
        out.paste(Image.fromarray(c),(x,y)); rects[name]=[x,y,w,h]; x+=w+16; rowh=max(rowh,h)
    out=out.crop((0,0,2048,min(1536,y+rowh+8)))
    b=io.BytesIO(); out.save(b,'WEBP',quality=86,method=4,exact=True)
    return n,rects,base64.b64encode(b.getvalue()).decode(),out
if __name__=='__main__':
    jobs=[(int(n),names.split(',')) for n,names in REQ.findall((here/'art-requests.md').read_text())]
    out={}; ok=True; contact=Image.new('RGB',(1536*2//2,1024*5//2),(110,140,150))
    with ProcessPoolExecutor(5) as ex:
        for i,(n,r,b,im) in enumerate(ex.map(one,jobs)):
            if r is None: print('sheet',n,'NOT CUT, found',len(im),im); ok=False; continue
            out[n]={'w':im.width,'h':im.height,'src':'data:image/webp;base64,'+b,'r':r}; print('sheet',n,len(r),'sprites',len(b)//1024,'KB')
            d=ImageDraw.Draw(im)
            for k,(x,y,w,h) in r.items(): d.rectangle((x,y,x+w,y+h),outline=(255,0,0,255),width=3); d.text((x+4,y+4),k,fill=(255,0,0,255),font_size=24)
            t=im.resize((768,im.height*768//2048)); t=t.crop((0,0,768,512)); contact.paste(t,((i%2)*768,i//2*512),t)
    contact.save(src/'contact-paper.jpg',quality=85)
    (here/'src').mkdir(exist_ok=True); (here/'src/art.js').write_text('export default '+json.dumps(out,separators=(',',':')))
    sys.exit(0 if ok else 1)
