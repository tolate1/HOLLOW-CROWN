from pathlib import Path
p=Path(__file__).parent
s=(p/'base16.html').read_text(); marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace(marker,(p/'district16.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · EARLY BUILD 0.9','HOLLOW CROWN · DEVELOPMENT 0.16')
s=s.replace('</style>',(p/'layout16.css').read_text()+'\n</style>',1)
# Inline event scope can resolve `write` to document.write; use an unambiguous name.
import re
s=s.replace(',write=(k,v)=>',',persistHC=(k,v)=>')
s=re.sub(r'(?<![\w.])write\(', 'persistHC(', s)
# Remove repeated decorative slabs from connected blocks only; preserve village drawing.
s=s.replace("rect(h.x-7,h.y+h.h+1,h.w+17,3,'#a9a16c');if(n>1){","if(!h.block16)rect(h.x-7,h.y+h.h+1,h.w+17,3,'#a9a16c');if(n>1&&!h.block16){")
(p/'index.html').write_text(s)
