from pathlib import Path
p=Path(__file__).parent
s=(p/'base24.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace('</style>',(p/'oaths24.css').read_text()+'\n</style>',1)
s=s.replace(marker,(p/'oaths24.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.23','HOLLOW CROWN · DEVELOPMENT 0.24')
(p/'index.html').write_text(s)
