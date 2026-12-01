from pathlib import Path
p=Path(__file__).parent
exec(compile((p/'build14.py').read_text(),str(p/'build14.py'),'exec'))
s=(p/'index.html').read_text()
marker="<button onclick=\"artLab()\">Атлас мира</button>"
assert s.count(marker)==1
(p/'index.html').write_text(s.replace(marker,marker+"<button onclick=\"location.href='world.html'\">Жизнь в королевстве <small>α</small></button>"))
