from pathlib import Path
p=Path(__file__).parent
s=(p/'base29.html').read_text()
a="const $=s=>document.querySelector(s),c=$('#world'),g=c.getContext('2d');"
b="const $=s=>document.querySelector(s),c=$('#world');let g=c.getContext('2d');"
d="building(h);g.restore();if(!h.block16)"
e="drawBuilding29(h,ox,oy);g.restore();if(!h.block16)"
m="window.addEventListener(\"blur\",()=>{keys={}});home();requestAnimationFrame(frame);"
assert all(s.count(k)==1 for k in (a,d,m))
s=s.replace(a,b).replace(d,e).replace(m,(p/'material29.js').read_text()+'\n'+m).replace('HOLLOW CROWN · DEVELOPMENT 0.28','HOLLOW CROWN · DEVELOPMENT 0.29')
(p/'index.html').write_text(s)
