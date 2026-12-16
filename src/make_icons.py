# Génère les icônes PWA (docs/icons). À relancer seulement si le logo change.
# Athlète en réception de snatch (overhead squat), Slate Blue sur noir, fin contour blanc. Dessin supersamplé x4 (bords lisses).
from PIL import Image, ImageDraw
BG='#000000';FILL='#8198B3';OUT='#FFFFFF'
def make(size,padfrac):
    SS=4;S=size*SS;pad=S*padfrac;w=S-2*pad;u=w/100
    im=Image.new('RGB',(S,S),BG);d=ImageDraw.Draw(im)
    P=lambda x,y:(pad+x*u,pad+y*u)
    def paint(col,g):
        # g = épaisseur ajoutée autour de chaque forme (contour)
        def line(pts,wd):
            q=[P(*t) for t in pts];r=(wd/2+g)*u
            d.line(q,fill=col,width=int(2*r),joint='curve')
            for x,y in q:d.ellipse([x-r,y-r,x+r,y+r],fill=col)
        def rect(x0,y0,x1,y1,r=0.7):
            a=P(x0-g,y0-g);b=P(x1+g,y1+g);d.rounded_rectangle([*a,*b],radius=(r+g)*u,fill=col)
        def poly(pts):
            q=[P(*t) for t in pts];d.polygon(q,fill=col)
            line(pts+[pts[0]],0)   # arrondit le pourtour (et épaissit de g)
        def disc(cx,cy,rad):
            x,y=P(cx,cy);r=(rad+g)*u;d.ellipse([x-r,y-r,x+r,y+r],fill=col)
        # barre
        rect(5,12.2,95,16.8,0.6)
        # disques rectangulaires (grands puis petits, de chaque côté)
        rect(12,3,19,26);rect(81,3,88,26)
        rect(20,7,25,22);rect(75,7,80,22)
        rect(7,10,11,19,0.5);rect(89,10,93,19,0.5)   # arrêts de disques
        # tête et cou
        disc(50,30.5,6.6);line([(50,36),(50,43)],4.2)
        # bras (prise large)
        line([(42,44),(31,14.5)],5.2);line([(58,44),(69,14.5)],5.2)
        # buste (épaules larges, taille fine)
        poly([(40,43),(60,43),(56.5,66),(43.5,66)])
        # bassin + jambes en squat profond
        line([(45,66),(31.5,77.5),(38,92.5)],7);line([(55,66),(68.5,77.5),(62,92.5)],7)
        # pieds
        rect(30,92,45,95.5,1.2);rect(55,92,70,95.5,1.2)
    paint(OUT,0.85)   # contour blanc fin
    paint(FILL,0)
    return im.resize((size,size),Image.LANCZOS)
for n,sz,p in [('icon-192',192,0.125),('icon-512',512,0.125),('icon-maskable-512',512,0.2),('apple-touch-icon',180,0.15)]:
    make(sz,p).save(f'docs/icons/{n}.png')
print('ok')
