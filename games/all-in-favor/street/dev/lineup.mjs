// Writes art-src/lineup-1.png and lineup-2.png: standing cutouts in the grid order the sleeping sheets use.
import {writeFileSync,readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
const S=(await import('../src/art.js')).default,here=new URL('.',import.meta.url).pathname,src=readFileSync(here+'gen-sheets.py','utf8');
const ids=JSON.parse(src.match(/^SLEEP=(.*)$/m)[1].replaceAll("'",'"')),out=ids.map(l=>l.map(id=>{const k=Object.keys(S).find(k=>S[k].r[id+'-stand']);return[k,...S[k].r[id+'-stand']]}));
const py=`import sys,json,base64,io
from PIL import Image
d=json.load(sys.stdin);im={k:Image.open(io.BytesIO(base64.b64decode(v))).convert('RGBA') for k,v in d['s'].items()}
for n,l in enumerate(d['o']):
    o=Image.new('RGB',(1536,1024),(236,232,222))
    for i,(k,x,y,w,h) in enumerate(l):
        a=im[k].crop((x,y,x+w,y+h));f=min(236/h,340/w);a=a.resize((int(w*f),int(h*f)));o.paste(a,(i%4*384+192-a.width//2,i//4*256+250-a.height),a)
    o.save(d['d']+f'lineup-{n+1}.png')
`;
execFileSync('python3',['-c',py],{input:JSON.stringify({s:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v.src.split(',')[1]])),o:out,d:here+'../../art-src/'})});
