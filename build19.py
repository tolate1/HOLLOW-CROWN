from pathlib import Path
p=Path(__file__).parent
s=(p/'base19.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace('</style>',(p/'interface19.css').read_text()+'\n</style>',1)
s=s.replace(marker,(p/'progression19.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.18','HOLLOW CROWN · DEVELOPMENT 0.19')
(p/'index.html').write_text(s)
