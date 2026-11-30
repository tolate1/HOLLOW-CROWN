from pathlib import Path
p=Path(__file__).parent
s=(p/'base24.html').read_text()
marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
assert s.count("if(f.wind===0){if(d<25&&Math.cos(Math.atan2(dy,dx)-f.angle)>.4&&!evading&&clearLine(f.x,f.y,hero.x,hero.y))")==2
s=s.replace("if(f.wind===0){if(d<25&&Math.cos(Math.atan2(dy,dx)-f.angle)>.4&&!evading&&clearLine(f.x,f.y,hero.x,hero.y))","if(f.wind===0){if(evading&&d<25&&Math.cos(Math.atan2(dy,dx)-f.angle)>.4&&clearLine(f.x,f.y,hero.x,hero.y))ironTrigger24();if(d<25&&Math.cos(Math.atan2(dy,dx)-f.angle)>.4&&!evading&&clearLine(f.x,f.y,hero.x,hero.y))")
assert s.count("if(!evading&&hitZone23(f,hero.x,hero.y,p)&&clearLine(f.x,f.y,hero.x,hero.y)){")==1
s=s.replace("if(!evading&&hitZone23(f,hero.x,hero.y,p)&&clearLine(f.x,f.y,hero.x,hero.y)){","if(evading&&hitZone23(f,hero.x,hero.y,p)&&clearLine(f.x,f.y,hero.x,hero.y))ironTrigger24();\n  if(!evading&&hitZone23(f,hero.x,hero.y,p)&&clearLine(f.x,f.y,hero.x,hero.y)){",1)
s=s.replace('</style>',(p/'oaths24.css').read_text()+'\n</style>',1)
s=s.replace(marker,(p/'oaths24.js').read_text()+'\n'+marker)
s=s.replace('HOLLOW CROWN · DEVELOPMENT 0.23','HOLLOW CROWN · DEVELOPMENT 0.24')
(p/'index.html').write_text(s)
