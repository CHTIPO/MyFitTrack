# Génère les icônes PWA (docs/icons). À relancer seulement si le logo change.
# Logo « MFT » stylisé seul, Slate Blue sur noir, sans bordure blanche. Haute résolution (jusqu'à 1024 px), supersamplé x4 (bords lisses).
from PIL import Image, ImageDraw
BG='#000000';FILL='#8198B3';OUT='#050a10'
def make(size,padfrac):
    SS=4;S=size*SS;pad=S*padfrac;w=S-2*pad;u=w/100
    im=Image.new('RGB',(S,S),BG)
    # fond stylisé : halo Slate Blue sombre au centre + bandes obliques (même inclinaison que les lettres) + liseré
    g=Image.radial_gradient('L').resize((S,S),Image.BICUBIC)            # 0 au centre -> 255 aux bords
    glow=g.point(lambda v:int(max(0,255-v*1.15)*0.55))                    # halo doux
    im=Image.composite(Image.new('RGB',(S,S),'#34475e'),im,glow)
    ov=Image.new('L',(S,S),0);od=ImageDraw.Draw(ov);u0=S/100
    for i in range(-6,15):                                               # bandes obliques fines
        x=i*13*u0;od.line([(x+0.16*S,0),(x-0.0*S,S)],fill=(90 if i%3==0 else 48),width=int((2.2 if i%3==0 else 1.2)*u0))
    im=Image.composite(Image.new('RGB',(S,S),FILL),im,ov)
    fr=Image.new('L',(S,S),0);fd=ImageDraw.Draw(fr);m=S*0.035
    if padfrac<0.15:fd.rounded_rectangle([m,m,S-m,S-m],radius=S*0.09,outline=120,width=max(2,int(0.5*u0)))   # fin liseré
    im=Image.composite(Image.new('RGB',(S,S),FILL),im,fr)
    d=ImageDraw.Draw(im)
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
        # --- initiales « MFT » stylisées (italique, angles vifs), sous la barre ---
        K=0.16;Y1=86
        Sk=lambda x,y:(x+(Y1-y)*K-6,y-12)
        def letter(pts):poly([Sk(x,y) for x,y in pts],0)
        letter([(10,86),(10,38),(20,38),(25,58),(30,38),(40,38),(40,86),(31,86),(31,62),(28,72),(22,72),(19,62),(19,86)])   # M
        letter([(45,86),(45,38),(67,38),(67,46),(54,46),(54,58),(64,58),(64,66),(54,66),(54,86)])                              # F
        letter([(70,38),(94,38),(94,46),(86,46),(86,86),(77,86),(77,46),(70,46)])                                               # T
    # aucune bordure autour des lettres
    paint(FILL,0)
    return im.resize((size,size),Image.LANCZOS)
for n,sz,p in [('icon-192',192,0.085),('icon-512',512,0.085),('icon-1024',1024,0.085),('icon-maskable-512',512,0.17),('icon-maskable-1024',1024,0.17),('apple-touch-icon',512,0.1)]:
    make(sz,p).save(f'docs/icons/{n}.png')
print('ok')
