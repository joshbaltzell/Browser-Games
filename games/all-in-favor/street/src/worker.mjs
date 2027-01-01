// Runs one "what if" in the background so the town keeps moving while it is added up.
import {replay} from './compare.mjs';
onmessage=e=>{const{id,snap,acts,end}=e.data,g=replay(snap,acts,end);let r;do{r=g.next();}while(!r.done);postMessage({id,row:r.value})};
