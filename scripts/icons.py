from PIL import Image, ImageDraw
def icon(size,name,scale):
    S=2048; im=Image.new('RGB',(S,S),'#17492f'); d=ImageDraw.Draw(im)
    def bez(a,b,c,e):
        return [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*e[i] for i in (0,1)) for t in [n/60 for n in range(61)]]
    P=lambda x,y:(S/2+(x-50)*S*scale/100,S/2+(y-50)*S*scale/100)
    d.polygon(bez(P(50,92),P(-5,60),P(8,0),P(50,28))+bez(P(50,28),P(92,0),P(105,60),P(50,92)),fill='#9bd36a')
    d.line([P(50,6),P(50,28),P(50,80)],fill='#f4fbef',width=int(S*.025*scale))
    for y in (46,60):
        for x in (28,72): d.line([P(50,y+10),P(x,y-4)],fill='#f4fbef',width=int(S*.014*scale))
    im.resize((size,size),Image.LANCZOS).save('public/'+name)
icon(192,'icon-192.png',.8); icon(512,'icon-512.png',.8); icon(512,'maskable-512.png',.6)
