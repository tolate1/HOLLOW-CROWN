from pathlib import Path
p=Path(__file__).parent
s=(p/'base23.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
assert s.count('if(f.hp<f.max){rect(f.x-6')==1
s=s.replace('if(f.hp<f.max){rect(f.x-6','if(f.hp<f.max&&!f.elite23){rect(f.x-6',1)
s=s.replace('</style>',(p/'encounters23.css').read_text()+'\n</style>',1)
s=s.replace(marker,(p/'encounters23.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.22','HOLLOW CROWN · DEVELOPMENT 0.23')
(p/'index.html').write_text(s)
