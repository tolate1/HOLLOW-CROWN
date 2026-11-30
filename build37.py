from pathlib import Path
p=Path(__file__).parent
s=(p/'base37.html').read_text().replace('HOLLOW CROWN · DEVELOPMENT 0.36','HOLLOW CROWN · DEVELOPMENT 0.37')
marker="window.addEventListener(\"blur\",()=>{keys={}});home();requestAnimationFrame(frame);"
assert s.count(marker)==1
s=s.replace(marker,(p/'crossroads37.js').read_text()+'\n'+marker)
(p/'index.html').write_text(s)
