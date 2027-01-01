// The songs of Alderbank, written for this game. Data only: sound.js plays them.
// A song is a list of bars, split by |. A bar is a chord, then its tune: note:length in beats (no length means one beat, - is a rest).
// beats: beats in a bar. bpm: beats a minute. strong: the beats where the tune should sit on the chord.
// bass, comp: [beat, chord note 0 low to 2 high]. tick: beats with a soft brush. inst: what plays comp. vol: evens out the loudness.
// verses: how each time through is played, in turn, so a long chapter does not repeat itself exactly.
//   lead: who has the tune. harm: a second voice below it. pad: held chords. spark: small high notes at the end of a line. rest:[from,to] bars where the tune sits out. thin: no comp.
// town: songs heard while the town is moving. Winter, hard times and the map view color these.
const tune=s=>s.trim().split('|').map(b=>{const[c,...w]=b.trim().split(/\s+/);let at=0;const mel=[];for(const x of w){const[n,d='1']=x.split(':');if(n!=='-')mel.push([at,midi(n),+d]);at+=+d}return{c,mel,len:at}});
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},pcOf=(l,s)=>(PC[l]+(s==='#'?1:s==='b'?-1:0)+12)%12;
export const midi=n=>{const[,l,s,o]=/^([A-G])([#b]?)(\d)$/.exec(n);return PC[l]+(s==='#'?1:s==='b'?-1:0)+12*(+o+1)};
export const chord=n=>{const[,l,s,q]=/^([A-G])([#b]?)(m7|m|7|)$/.exec(n),r=pcOf(l,s),m=q[0]==='m';return{root:r,tones:[r,(r+(m?3:4))%12,(r+7)%12,...(q.endsWith('7')?[(r+10)%12]:[])]}};
// Hard times: the same tune with its key turned from major to minor. The chord that leads home keeps its bright note.
export const darken=(m,key,root)=>{const d=((m-key)%12+12)%12;return d===4||d===9||d===11&&(root-key+12)%12!==7?m-1:m};

// The game's theme.
const T1='D F#5:1.5 E5:.5 F#5 B4|D A4:2 D5 E5|Bm F#5:1.5 G5:.5 F#5 D5|A E5:3 -|G G5:1.5 F#5:.5 G5 D5|D F#5:2 D5 B4|',T2='G B4 D5 G5:2|D F#5:1.5 E5:.5 D5:2|Em B4 E5 G5:2|F#m A5:1.5 G5:.5 F#5:2|G B5:1.5 A5:.5 G5 D5|D A5:1.5 G5:.5 F#5:2|Em G5 F#5 E5 B4|A7 C#5 E5 A4:2|',
 TA=T1+'Em E5:1.5 F#5:.5 G5 E5|A A4:2 C#5 E5|',TZ=T1+'A7 E5:1.5 F#5:.5 E5 C#5|D D5:3 -';
// Kids and care: a skipping tune, two skips to a bar.
const K1='F A4:2 C5 F5:2 C5|Bb D5:2 F5 D5:3|',K9='F A4:2 C5 F5:2 C5|Bb Bb5:3 F5:3|C G5:2 E5 C5 D5 E5|F F5:3 -:3|',KA=K1+'F C5:2 A4 F4:2 A4|C G4:2 E4 G4:3|'+K9,
 KB=K1+'Gm D5 C5 Bb4 G4:2 Bb4|C C5:3 E5:3|Dm F5:2 D5 A4:2 D5|Bb Bb4:2 D5 F5:3|C E5 F5 G5 C5:2 E5|F F5:3 -:3|',
 KC='Bb D5:2 D5 D5 C5 Bb4|F A4:2 C5 F5:3|Bb D5:2 D5 F5 D5 Bb4|C G5:3 E5:3|Dm F5 E5 D5 A4:3|Bb F5 D5 Bb4 D5:3|Gm G4:2 Bb4 D5:2 F5|C7 E5:2 G5 C5:3|';
// Work and money: a steady walk.
const W1='C G4 C5 E5 D5|C C5:1.5 D5:.5 E5:2|F A4 C5 F5 E5|G D5:1.5 C5:.5 B4:2|Am C5 E5 A5 G5|Em E5:1.5 D5:.5 B4:2|',WA=W1+'F C5 A4 F4 A4|G G4:3 -|',WZ=W1+'G7 F5 D5 B4 D5|C C5:3 -|',
 WB='Am A4 -:.5 A4:.5 C5 E5|F F5:1.5 E5:.5 C5:2|Am A4 -:.5 A4:.5 C5 A5|G G5:1.5 F5:.5 D5:2|F A5 G5 F5 C5|C G5 E5 C5 E5|Dm D5:1.5 E5:.5 F5 D5|G G5 F5 D5 B4|';
// Homes and neighbors: the first waltz of Alderbank.
const H1='G B4:2 D5|Em E5:1.5 D5:.5 B4|C C5:2 E5|D D5:3|G B4 A4 G4|Em A4:2 B4|',HA=H1+'Am C5:1.5 B4:.5 A4|D7 A4:2 F#4|',HZ=H1+'Am A4 C5 A4|G G4:3|',
 HB='C E5 G5 E5|G D5:2 B4|Am C5 E5 C5|Em B4:3|C C5 D5 E5|Bm F#5:2 D5|Am E5:1.5 D5:.5 C5|D7 D5:2 A4|';
// Fast forward: pizzicato, all short notes.
const F1='G D5:.5 B4:.5 D5 G4 B4|C E5:.5 C5:.5 E5 G4:2|D F#5:.5 D5:.5 F#5 A4 D5|G G5 D5 B4:2|Em G5:.5 E5:.5 G5 B4 E5|C E5 C5 G4:2|',FA=F1+'Am C5:.5 D5:.5 E5 C5 A4|D D5 - A4 -|',FZ=F1+'D F#5 E5 D5 A4|G G4 - G5 -|',
 FB='C G5 -:.5 E5:.5 C5 E5|G D5 -:.5 B4:.5 G4:2|C G5 -:.5 E5:.5 C5 G4|D A4 D5 F#5:2|Em G5 -:.5 F#5:.5 E5 B4|Bm F#5 -:.5 D5:.5 B4:2|C E5 D5 C5 G4|D7 A4 C5 F#5 D5|';
// Night: a rocking lullaby.
const N1='Eb Bb4:2 G4|Ab C5:2 Ab4|Eb Bb4 Ab4 G4|Bb F4:3|Cm G4:2 C5|Ab Eb5:2 C5|';

const S=(id,name,key,beats,bpm,strong,o,text)=>({id,name,key,beats,bpm,strong,vol:1,comp:[],bass:[[0,0]],tick:[],inst:'pluck',...o,bars:tune(text)});
export const SONGS=Object.fromEntries([
 S('title','Good morning, Alderbank',2,4,96,[0,2],{bass:[[0,0],[2,2]],comp:[[1,0],[1.5,1],[2,2],[3,1]],verses:[{lead:'kalimba'},{lead:'flute',spark:1},{lead:'kalimba',harm:1,pad:1},{lead:'reed',spark:1,rest:[0,8],pad:1}]},TA+TZ+'|'+T2+TZ),
 S('meeting','Chairs in a circle',0,4,72,[0,2],{vol:1.1,comp:[[2,1]],inst:'felt',verses:[{lead:'felt',pad:1,thin:1},{lead:'felt',pad:1},{lead:'flute',pad:1,rest:[0,8]},{lead:'felt',harm:1,pad:1,thin:1}]},
  'C E5:3 D5|Am E5:2 A4:2|F C5:3 D5|G D5:2 B4:2|C G4:2 C5:2|Em B4:3 C5|F A4:2 C5 D5|G D5:4|Am E5:3 G5|F A5:2 F5 E5|C G5:2 E5:2|G D5:3 E5|F F5:2 C5:2|C E5:2 C5:2|Dm7 D5:3 C5|G B4:2 D5:2'),
 S('play','Paper boats',5,6,264,[0,3],{vol:.76,town:1,bass:[[0,0],[3,2]],comp:[[2,1],[3,0],[5,2]],tick:[2,5],verses:[{lead:'kalimba'},{lead:'flute',spark:1},{lead:'kalimba',harm:1},{lead:'pluck',pad:1,rest:[16,24],spark:1}]},(KA+KB+KC+KB).slice(0,-1)),
 S('work','The long way to the hotel',0,4,108,[0,2],{vol:1.08,town:1,bass:[[0,0],[1,1],[2,2],[3,1]],comp:[[1,1],[1,2],[3,0],[3,2]],tick:[1,3],verses:[{lead:'reed'},{lead:'kalimba',spark:1},{lead:'reed',harm:1},{lead:'kalimba',rest:[0,8],pad:1,spark:1}]},(WA+WZ+WB+WZ).slice(0,-1)),
 S('homes','Kettle waltz',7,3,98,[0],{town:1,comp:[[1,0],[1,1],[2,1],[2,2]],tick:[1,2],verses:[{lead:'kalimba'},{lead:'kalimba',spark:1},{lead:'flute',rest:[0,8],pad:1},{lead:'kalimba',harm:1}]},(HA+HZ+HB+HZ).slice(0,-1)),
 S('years','The river goes on',10,4,66,[0,2],{vol:1.08,town:1,bass:[[0,0],[2,2]],comp:[[.5,0],[1,1],[1.5,2],[2.5,0],[3,1]],verses:[{lead:'flute',pad:1},{lead:'kalimba',pad:1,spark:1},{lead:'reed',harm:1},{lead:'felt',pad:1,rest:[0,8],spark:1}]},
  'Bb D5:3 C5|Gm D5:2 G4:2|Eb G4:2 Bb4 C5|F C5:4|Bb D5:3 Eb5|Dm F5:2 D5:2|Eb G5:3 F5|F C5:2 F5:2|Gm Bb5:3 A5|Dm A5:2 F5:2|Eb G5:2 Eb5:2|Bb F5:2 D5:2|Cm Eb5:3 D5|Gm D5:2 Bb4:2|Eb Bb4 C5 G4:2|F A4:3 C5|Bb D5 F5 Bb5:2|Eb G5:3 F5|Dm F5:2 A4:2|Gm D5:3 C5|Cm Eb5 D5 C5 G4|F A4:2 C5:2|Bb Bb4:4|F7 -:2 F4:2'),
 S('fast','Hurry, says the clock',7,4,144,[0,2],{bass:[[0,0],[2,2]],comp:[[1,1],[3,1]],tick:[1,3],verses:[{lead:'pluck'},{lead:'pluck',rest:[8,16],spark:1},{lead:'kalimba'},{lead:'pluck',rest:[0,8],harm:1}]},(FA+FZ+FB+FZ).slice(0,-1)),
 S('night','Lamps out',3,3,66,[0],{vol:1.3,town:1,comp:[[1,1],[2,2]],inst:'felt',verses:[{lead:'box',pad:1},{lead:'flute',pad:1},{lead:'box',harm:1,pad:1,thin:1},{lead:'felt',pad:1,rest:[8,16],spark:1}]},
  N1+'Bb D5 C5 Bb4|Eb Bb4:3|Ab C5:2 Eb5|Eb Bb4:2 Eb5|Fm C5 Bb4 Ab4|Bb D5:3|Cm Eb5:2 D5|Gm D5:2 Bb4|Ab C5 Bb4 Ab4|Bb F4:2 Ab4|'+N1+'Bb7 Ab4 G4 F4|Eb Eb4:3'),
 S('ending','What the season left',2,4,76,[0,2],{vol:.97,bass:[[0,0],[2,2]],comp:[[1,0],[1.5,1],[3,2]],inst:'felt',verses:[{lead:'felt',pad:1},{lead:'flute',pad:1},{lead:'felt',harm:1,pad:1,spark:1}]},
  'Bm F#5:1.5 E5:.5 F#5 B4|G B4:2 D5:2|D A4:1.5 B4:.5 A4 F#4|A E5:3 -|Bm F#5:1.5 G5:.5 F#5 D5|G G5:2 D5:2|Em E5:1.5 D5:.5 B4:2|A C#5:2 E5:2|G D5:2 B4 D5|D F#5:3 E5|G D5:2 G4 A4|A A4 B4 C#5:2|Bm D5:1.5 C#5:.5 B4 F#4|G G4 B4 D5 E5|A7 E5:2 C#5 B4|D A4:3 -'),
].map(s=>[s.id,s]));

const CHAPTER={nora:'play',older:'play',center:'play',payday:'work',slump:'work',closing:'work',winter:'homes',rent:'homes',elder:'homes',years:'years'};
// Which song belongs to this moment. Seen from high up the days fly past, so the lullaby is only for a night watched from the street.
export const songFor=({where,chapter,fast}={},{night=0,zoom=0}={})=>where==='title'||where==='meeting'||where==='ending'?where:fast?'fast':night>.5&&zoom<.2?'night':CHAPTER[chapter]||'homes';
