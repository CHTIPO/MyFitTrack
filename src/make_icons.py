# Génère les icônes PWA (docs/icons). À relancer seulement si le logo change.
from PIL import Image, ImageDraw
S=1024
def make(size,pad):
    # Athlète en réception de snatch (overhead squat) : barre au-dessus de la tête, prise large, jambes fléchies.
    im=Image.new('RGB',(S,S),'#000000');d=ImageDraw.Draw(im)
    c='#8198B3';w=S-2*pad;u=w/100;ox=pad;oy=pad
    P=lambda x,y:(ox+x*u,oy+y*u)
    def line(pts,wd):
        q=[P(*t) for t in pts];r=wd*u/2
        d.line(q,fill=c,width=int(wd*u),joint='curve')
        for x,y in q:d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    def rr(x0,y0,x1,y1,r):d.rounded_rectangle([*P(x0,y0),*P(x1,y1)],radius=r*u,fill=c)
    # barre + disques
    rr(6,12,94,17,2.5)
    rr(13,3,20,26,3);rr(80,3,87,26,3)
    rr(21,7,26,22,2);rr(74,7,79,22,2)
    # tête
    x,y=P(50,31);r=6.5*u;d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    # bras (prise large) et torse
    line([(42,44),(31,14.5)],5.5);line([(58,44),(69,14.5)],5.5)
    line([(42,43),(58,43)],7)
    line([(50,43),(50,66)],11)
    # jambes en squat profond
    line([(45,66),(31,77),(38,93)],7);line([(55,66),(69,77),(62,93)],7)
    rr(31,92,45,96,2);rr(55,92,69,96,2)
    return im.resize((size,size),Image.LANCZOS)
for n,sz,p in [('icon-192',192,130),('icon-512',512,130),('icon-maskable-512',512,200),('apple-touch-icon',180,150)]:
    make(sz,p).save(f'docs/icons/{n}.png')
print('ok')
