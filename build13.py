from pathlib import Path
p=Path(__file__).parent
s=(p/'base.html').read_text(); marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
(p/'index.html').write_text(s.replace(marker,(p/'architecture13.js').read_text()+'\n'+marker))
