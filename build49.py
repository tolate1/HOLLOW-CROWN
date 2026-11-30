from pathlib import Path
import json
p=Path(__file__).parent
s=(p/'base49.html').read_text()
for a,b in json.loads((p/'patch49.json').read_text()):
 assert s.count(a)==1,a
 s=s.replace(a,b)
marker="window.addEventListener(\"blur\",()=>{keys={}});home();requestAnimationFrame(frame);"
assert s.count(marker)==1
s=s.replace(marker,(p/'combat49.js').read_text()+'\n'+marker)
(p/'index.html').write_text(s)
