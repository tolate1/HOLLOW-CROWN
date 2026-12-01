from pathlib import Path
p=Path(__file__).parent
s=(p/'base18.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1, 'source marker must occur exactly once'
assert s.count('HOLLOW CROWN · DEVELOPMENT 0.17')==1, 'unexpected baseline footer'
s=s.replace('</style>',(p/'layout18.css').read_text()+'\n</style>',1)
s=s.replace(marker,(p/'district18.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.17','HOLLOW CROWN · DEVELOPMENT 0.18')
assert 'HOLLOW CROWN · DEVELOPMENT 0.18' in s
(p/'index.html').write_text(s)
