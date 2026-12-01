from pathlib import Path
import json
p=Path(__file__).parent
s=(p/'base57.html').read_text()
for a,b in json.loads((p/'patch57.json').read_text()):
 assert s.count(a)==1,a
 s=s.replace(a,b)
marker="// All save validators and their constant dependencies must exist before boot.\nbootChronicles45();"
assert s.count(marker)==1
s=s.replace(marker,(p/'market57.js').read_text()+'\n'+marker)
(p/'index.html').write_text(s)
