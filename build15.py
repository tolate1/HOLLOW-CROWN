from pathlib import Path
p=Path(__file__).parent
exec(compile((p/'build14.py').read_text(),str(p/'build14.py'),'exec'))
s=(p/'index.html').read_text()
marker="<button onclick=\"artLab()\">Атлас мира</button>"
assert s.count(marker)==1
(p/'index.html').write_text(s.replace(marker,marker+"<button onclick=\"location.href='world.html'\">Жизнь в королевстве <small>α</small></button>"))

# Reproduce the original canvas-world bridge without changing legacy art/build inputs.
s=(p/'index.html').read_text()
scripts=["world15.js","world16.js","world17.js","world18.js","district18.js","world19.js","world20.js","world21.js","world22.js","world23.js","world24.js","world25.js","world26.js","world27.js","world28.js","world29.js","world30.js","world32.js","battleBridge30.js"]
tags=''.join('<script src="'+name+'"></script>' for name in scripts)
marker='</div></div><script>\nconst $='
assert s.count(marker)==1
s=s.replace(marker,'</div></div>'+tags+'<script>\nconst $=')
marker='home();requestAnimationFrame(frame);</script>'
assert s.count(marker)==1
(p/'index.html').write_text(s.replace(marker,'if(!installWorldBattle())home();requestAnimationFrame(frame);</script>'))
