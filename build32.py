from pathlib import Path
import json
p=Path(__file__).parent
s=(p/'base32.html').read_text()
for a,b,n in json.loads((p/'patch32.json').read_text()):
 assert s.count(a)==n,a
 s=s.replace(a,b)
marker="window.addEventListener(\"blur\",()=>{keys={}});home();requestAnimationFrame(frame);"
assert s.count(marker)==1
s=s.replace(marker,(p/'combat32.js').read_text()+'\n'+marker)
(p/'index.html').write_text(s)
