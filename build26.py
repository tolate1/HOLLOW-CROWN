from pathlib import Path
p=Path(__file__).parent
s=(p/'base26.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
assert s.count("f.elite23==='marshal'?60:45")==1
s=s.replace("f.elite23==='marshal'?60:45","f.elite23==='marshal'?69:45",1)
assert s.count("f.elite23==='marshal'?52:39")==1
s=s.replace("f.elite23==='marshal'?52:39","f.elite23==='marshal'?61:39",1)
s=s.replace(marker,(p/'civic26.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.25','HOLLOW CROWN · DEVELOPMENT 0.26')
(p/'index.html').write_text(s)
