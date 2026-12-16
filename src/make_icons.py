# Génère les icônes PWA (docs/icons). À relancer seulement si le logo change.
from PIL import Image, ImageDraw
S=1024
def make(size,pad):
    im=Image.new('RGB',(S,S),'#000000');d=ImageDraw.Draw(im)
    c='#8198B3';k=pad  # marge de sécurité
    w=S-2*k;cx=S//2;cy=S//2
    u=w/100
    def rr(x0,y0,x1,y1,r):d.rounded_rectangle([cx+(x0-50)*u,cy+(y0-50)*u,cx+(x1-50)*u,cy+(y1-50)*u],radius=r*u,fill=c)
    rr(8,46,92,54,2)          # barre
    rr(20,24,32,76,4);rr(68,24,80,76,4)   # grosses plaques
    rr(33,32,40,68,3);rr(60,32,67,68,3)   # petites plaques
    rr(8,38,16,62,3);rr(84,38,92,62,3)    # embouts
    return im.resize((size,size),Image.LANCZOS)
for n,sz,p in [('icon-192',192,130),('icon-512',512,130),('icon-maskable-512',512,200),('apple-touch-icon',180,150)]:
    make(sz,p).save(f'docs/icons/{n}.png')
print('ok')
