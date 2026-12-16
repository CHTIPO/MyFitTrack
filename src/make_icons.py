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
        def rect(x0,y0,x1,y1,r=0):
            a=P(x0-g,y0-g);b=P(x1+g,y1+g);d.rounded_rectangle([*a,*b],radius=(r+g)*u if g else r*u,fill=col)
        def poly(pts):
            q=[P(*t) for t in pts];d.polygon(q,fill=col)
            line(pts+[pts[0]],0)   # arrondit le pourtour (et épaissit de g)
        def disc(cx,cy,rad):
            x,y=P(cx,cy);r=(rad+g)*u;d.ellipse([x-r,y-r,x+r,y+r],fill=col)
        def tap(p0,w0,p1,w1):
            # membre effilé : largeur w0 en p0, w1 en p1
            import math
            dx,dy=p1[0]-p0[0],p1[1]-p0[1];L=math.hypot(dx,dy);nx,ny=-dy/L,dx/L
            poly([(p0[0]+nx*w0/2,p0[1]+ny*w0/2),(p1[0]+nx*w1/2,p1[1]+ny*w1/2),(p1[0]-nx*w1/2,p1[1]-ny*w1/2),(p0[0]-nx*w0/2,p0[1]-ny*w0/2)])
        # barre fine
        rect(3,15.1,97,16.9,0)
        # piles de disques rectangulaires (angles vifs), de plus en plus petits vers l'intérieur
        for sx in (1,-1):
            X=lambda x:50+sx*(x-50)
            for (xa,xb,ya,yb) in [(10,14.2,2,30),(15.1,19.1,5,27),(20,23.8,8.5,23.5)]:
                x0,x1=sorted((X(xa),X(xb)));rect(x0,ya,x1,yb,0)
        # tête et cou
        disc(50,30.5,6.8);tap((50,35),5,(50,43),7)
        # bras en V, effilés vers les mains
        tap((39.5,44),7,(31,16),3.6);tap((60.5,44),7,(69,16),3.6)
        # buste en trapèze, épaules larges, taille fine
        poly([(36.5,43),(63.5,43),(58.5,64),(41.5,64)])
        # jambes droites écartées (V inversé), effilées vers les chevilles
        tap((46,62),9,(36,94),4.6);tap((54,62),9,(64,94),4.6)
    paint(OUT,0.85)   # contour blanc fin
    paint(FILL,0)
    return im.resize((size,size),Image.LANCZOS)
for n,sz,p in [('icon-192',192,0.125),('icon-512',512,0.125),('icon-maskable-512',512,0.2),('apple-touch-icon',180,0.15)]:
    make(sz,p).save(f'docs/icons/{n}.png')
print('ok')
