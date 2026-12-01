from pathlib import Path
import json
p=Path(__file__).parent
s=(p/'base53.html').read_text()
for a,b in json.loads((p/'patch53.json').read_text()):
 assert s.count(a)==1,a
 s=s.replace(a,b)
marker="window.addEventListener(\"blur\",()=>{keys={}});home();requestAnimationFrame(frame);"
assert s.count(marker)==1
s=s.replace(marker,(p/'weather53.js').read_text()+'\n'+marker)
(p/'index.html').write_text(s)
