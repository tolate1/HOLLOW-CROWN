from pathlib import Path
p=Path(__file__).parent
s=(p/'base41.html').read_text().replace('HOLLOW CROWN · DEVELOPMENT 0.40','HOLLOW CROWN · DEVELOPMENT 0.41')
marker="window.addEventListener(\"blur\",()=>{keys={}});home();requestAnimationFrame(frame);"
assert s.count(marker)==1
s=s.replace(marker,(p/'interiors41.js').read_text()+'\n'+marker)
(p/'index.html').write_text(s)
