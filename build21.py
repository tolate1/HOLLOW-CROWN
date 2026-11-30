from pathlib import Path
p=Path(__file__).parent
s=(p/'base21.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace(marker,(p/'combat21.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.20','HOLLOW CROWN · DEVELOPMENT 0.21')
(p/'index.html').write_text(s)
