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
        def poly(pts,rd=0):
            q=[P(*t) for t in pts];d.polygon(q,fill=col)
            line(pts+[pts[0]],rd)   # rd = arrondi du pourtour (et épaissit de g)
        def disc(cx,cy,rad):
            x,y=P(cx,cy);r=(rad+g)*u;d.ellipse([x-r,y-r,x+r,y+r],fill=col)
        def tap(p0,w0,p1,w1):
            # membre effilé : largeur w0 en p0, w1 en p1
            import math
            dx,dy=p1[0]-p0[0],p1[1]-p0[1];L=math.hypot(dx,dy);nx,ny=-dy/L,dx/L
            poly([(p0[0]+nx*w0/2,p0[1]+ny*w0/2),(p1[0]+nx*w1/2,p1[1]+ny*w1/2),(p1[0]-nx*w1/2,p1[1]-ny*w1/2),(p0[0]-nx*w0/2,p0[1]-ny*w0/2)])
            disc(p0[0],p0[1],w0/2);disc(p1[0],p1[1],w1/2)
        # barre fine
        rect(3,15.1,97,16.9,0)
        # piles de disques rectangulaires (angles vifs), de plus en plus petits vers l'intérieur
        for sx in (1,-1):
            X=lambda x:50+sx*(x-50)
            for (xa,xb,ya,yb) in [(9,12.6,9,23),(13.5,17.5,5.5,26.5),(18.4,23.2,2,30)]:
                x0,x1=sorted((X(xa),X(xb)));rect(x0,ya,x1,yb,0)
        # --- personnage : squelette de capsules effilées, proportions naturelles ---
        disc(50,29,6.6)                                   # tête
        tap((50,34),4.6,(50,42),6.4)                      # cou
        tap((50,44),17,(50,60),10.5)                      # thorax -> taille
        tap((50,60),10.5,(50,68),10.5)                    # bassin (même largeur que la taille)
        for sx in (1,-1):
            M=lambda x:50+sx*(x-50)
            tap((M(41),44),6,(M(34.5),30),5)              # épaule -> coude (légèrement écarté)
            tap((M(34.5),30),5,(M(31),16.5),3.8)          # coude -> main sur la barre
            tap((M(45.5),67),8.2,(M(42.5),81),6.2)        # cuisse
            tap((M(42.5),81),6.2,(M(39.5),93),4.6)        # mollet
            tap((M(39.5),93.2),4.6,(M(35.5),95.4),3.6)    # pied
    paint(OUT,0.85)   # contour blanc fin
    paint(FILL,0)
    return im.resize((size,size),Image.LANCZOS)
for n,sz,p in [('icon-192',192,0.125),('icon-512',512,0.125),('icon-maskable-512',512,0.2),('apple-touch-icon',180,0.15)]:
    make(sz,p).save(f'docs/icons/{n}.png')
print('ok')
