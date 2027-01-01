# Cuts all the art sheets into atlases and writes src/art.js with the images embedded, because
# WebGL cannot load image files when a page is opened from file://. Uses the cutter from the spike.
# Sheets from 21 on have no standing picture, so each cutout is resized until the head is as big as in
# that person's -stand picture: the game sizes a pose by its height next to the standing one.
import io,json,re,base64,importlib.util
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from scipy.signal import fftconvolve as fc
from PIL import Image,ImageDraw
here=Path(__file__).resolve().parent; game=here.parents[1]
s=importlib.util.spec_from_file_location('cut',game/'dev/spike-paper-town/pack-art.py'); cut=importlib.util.module_from_spec(s); s.loader.exec_module(cut)
REQ=re.compile(r"^\*\*CO-(\d+) .*?names: `([^`]+)`",re.M)
NEW=21          # first sheet whose cutouts are resized to match
SIZE={'hugo-sit':1.06,'otto-wave':1.06,'otto-egg1':1.08,'ezra-x1':1.05,'pearl-wave':1.06}         # sizes set by eye where the match below goes wrong, as a share of the sheet's own size
SEAM={32:(600,930,1276,1279)}  # cream edges that touch: clear these pixels (top, bottom, left, right). Ivy's rabbit's ear meets her next pose
load=cut.ss.load
def run(a):
    def clear(path):
        im=load(path)
        if a[0] in SEAM: t,b,l,r=SEAM[a[0]]; q=np.array(im); q[t:b,l:r,3]=0; im=Image.fromarray(q)
        return im
    cut.ss.load=clear; return cut.one(a)
def arr(im,f):
    im=im.resize((max(1,round(im.width*f)),max(1,round(im.height*f))),Image.LANCZOS); a=np.array(im,float); m=(a[...,3]>128)*1.; return a[...,:3]*m[...,None],m
def match(head,im,fs):  # best normalized correlation of the standing head over sizes; returns (score, size)
    best=(-1,1)
    for f in fs:
        a,_=arr(im,f); H,M=head
        a=np.pad(a,((12,12),(12,12),(0,0)))
        if a.shape[0]<H.shape[0] or a.shape[1]<H.shape[1]: continue
        n=M.sum(); num=0; va=0; vh=0; K=M[::-1,::-1]
        for c in range(3):
            h=(H[...,c]-(H[...,c]*M).sum()/n)*M; num=num+fc(a[...,c],h[::-1,::-1],'valid'); s1=fc(a[...,c],K,'valid'); va=va+fc(a[...,c]**2,K,'valid')-s1*s1/n; vh+=(h*h).sum()
        q=float((num/np.sqrt(np.maximum(va,1)*vh)).max())
        if q>best[0]: best=(q,f)
    return best
def fit(a):
    name,im,stand=a
    if stand is None: return name,1,min(1,470/im.height)  # a building
    if name in SIZE: return name,1,SIZE[name]
    k=100/stand.height; top=stand.crop((0,0,stand.width,int(stand.height*.56))); H,M=arr(top,k)
    q,f=match((H,M),im,np.arange(.55,1.75,.05)*k); q,f=match((H,M),im,f+np.arange(-.05,.051,.01)*k); f/=k
    if name.endswith('-step'): f=min(f,1.06*stand.height/im.height)  # so nobody grows tall in the middle of a stride
    return name,round(q,2),round(f,3)
def steady(fits):  # a weak match far from the rest of that person's row takes the row's middle size
    who=lambda k:k.rsplit('-',1)[0]; mid={w:float(np.median([f for k,q,f in fits if who(k)==w and q>=.6] or [f for k,q,f in fits if who(k)==w])) for w in {who(k) for k,*_ in fits}}
    return [(k,q,f if q>=.6 or k in SIZE or .88<f/mid[who(k)]<1.17 else mid[who(k)]) for k,q,f in fits]
def pet(pics):  # the game draws every pet picture equally tall, so give them all one height, with empty paper above and feet at the bottom
    f=230/pics['pet'].height; q={k:p.convert('RGBa').resize((round(p.width*f),round(p.height*f)),Image.LANCZOS).convert('RGBA') for k,p in pics.items()}; h=max(p.height for p in q.values()); r=[]
    for k,p in q.items(): o=Image.new('RGBA',(p.width,h),(250,244,230,0)); o.paste(p,(0,h-p.height)); r.append((k,o))
    return r
def shelf(pics):  # lay the resized cutouts out in one atlas, the way the cutter does
    out=Image.new('RGBA',(2048,2048),(250,244,230,0)); r={}; x=y=8; row=0
    for k,p in pics:
        if x+p.width+8>2048: x=8; y+=row+16; row=0
        out.paste(p,(x,y)); r[k]=[x,y,*p.size]; x+=p.width+16; row=max(row,p.height)
    out=out.crop((0,0,2048,y+row+8)); a=np.array(out); a[a[...,3]==0]=(250,244,230,0); out=Image.fromarray(a)
    b=io.BytesIO(); out.save(b,'WEBP',quality=82,method=6,exact=True); return r,base64.b64encode(b.getvalue()).decode(),out
if __name__=='__main__':
    jobs=[(int(n),names.split(',')) for f in(game/'dev/spike-paper-town/art-requests.md',here/'art-requests.md') for n,names in REQ.findall(f.read_text())]
    jobs=[j for j in jobs if (game/f'art-src/sheet-{j[0]}.png').exists()]
    out={}; new=[]; stand={}; last={k:n for n,l in jobs for k in l}  # a picture drawn again on a later sheet replaces the first one
    with ProcessPoolExecutor(6) as ex:
        for n,r,b,im in ex.map(run,jobs):
            want=sum(last[k]==n for k in dict(jobs)[n]); note=''
            for k,(x,y,w,h) in r.items():
                if k.endswith('-stand'): stand[k[:-6]]=im.crop((x,y,x+w,y+h))
            r={k:v for k,v in r.items() if last[k]==n}
            if 'pet' in r: r,b,im=shelf(pet({k:im.crop((x,y,x+w,y+h)) for k,(x,y,w,h) in r.items()}))
            elif n>=NEW and not any(k.endswith('-lie') for k in r):
                pics={k:im.crop((x,y,x+w,y+h)) for k,(x,y,w,h) in r.items()}
                fits=steady(list(ex.map(fit,[(k,p,stand.get(k.rsplit('-',1)[0])) for k,p in pics.items()]))); note=' '.join(f'{k}:{f}({q})' for k,q,f in fits)
                r,b,im=shelf([(k,pics[k].convert('RGBa').resize((max(1,round(pics[k].width*f)),max(1,round(pics[k].height*f))),Image.LANCZOS).convert('RGBA') if abs(f-1)>.012 else pics[k]) for k,q,f in fits])
            print('sheet',n,len(r),'of',want,len(b)//1024,'KB','' if len(r)==want else 'MISSING',note)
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
