from pathlib import Path
p=Path(__file__).parent
s=(p/'base17.html').read_text();marker='window.addEventListener("blur",()=>{keys={}});home();requestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace(marker,(p/'civic17.js').read_text()+'\n'+marker)
s=s.replace('DEVELOPMENT 0.16','DEVELOPMENT 0.17')
# Fix existing district atlas internal clipping; move groups apart vertically.
s=s.replace('id="blocksLab16" width="300" height="160"','id="blocksLab16" width="300" height="260"').replace('c.width=300;c.height=160;','c.width=300;c.height=260;').replace("rect(0,0,300,160,'#85b451')","rect(0,0,300,260,'#85b451')").replace('y:h.y-62','y:h.y-12')
(p/'index.html').write_text(s)
