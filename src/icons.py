from PIL import Image, ImageDraw, ImageFont
import os
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'icons') + '/'
F='/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'
def make(size, path, maskable=False, radius=False):
    S=size*4
    img=Image.new('RGBA',(S,S),(0,0,0,0))
    d=ImageDraw.Draw(img)
    vinho=(107,39,55,255)
    if radius: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.22),fill=vinho)
    else: d.rectangle([0,0,S,S],fill=vinho)
    # soft rose circle
    scale=0.62 if maskable else 0.78
    r=int(S*scale/2); c=S//2
    d.ellipse([c-r,c-r,c+r,c+r],outline=(242,217,212,255),width=max(2,S//110))
    f=ImageFont.truetype(F,int(S*scale*0.62))
    bb=d.textbbox((0,0),'V',font=f)
    w,h=bb[2]-bb[0],bb[3]-bb[1]
    d.text((c-w/2-bb[0],c-h/2-bb[1]-S*0.01),'V',font=f,fill=(255,247,244,255))
    img.resize((size,size),Image.LANCZOS).save(path)
make(192,'' + OUT + 'icon-192.png')
make(512,'' + OUT + 'icon-512.png')
make(512,'' + OUT + 'maskable-512.png',maskable=True)
make(180,'' + OUT + 'apple-touch-icon.png')
make(64,'' + OUT + 'favicon.png',radius=True)
