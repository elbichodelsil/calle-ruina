import os
d=os.path.dirname(os.path.abspath(__file__));src=os.path.join(d,'src')
h=open(os.path.join(src,'index.html')).read()
for tag,f in [('FACES','faces.js'),('CORE','core.js'),('DRAW','draw.js'),('UI','ui.js')]:
    h=h.replace('/*%s*/'%tag, open(os.path.join(src,f)).read().replace('</script','<\\/script'))
open(os.path.join(d,'index.html'),'w').write(h)
print('ok',len(h))
