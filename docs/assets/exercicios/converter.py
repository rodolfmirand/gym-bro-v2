import sys
from PIL import Image,ImageChops
o,*ps=sys.argv[1:]
for n,p in enumerate(ps,1):
    i=Image.open(p).convert('RGB').resize((640,640),Image.LANCZOS)
    # fundo igual ao do app (#111111): tudo que é quase preto vira exatamente 17
    m=i.convert('L').point(lambda v:255 if v<26 else 0)
    i.paste((17,17,17),mask=m); i=ImageChops.lighter(i,Image.new('RGB',i.size,(17,17,17)))
    i.save(f'{o}/{n}.webp',quality=82,method=6)
    j=Image.open(f'{o}/{n}.webp').convert('RGB'); print(p[-14:],'cantos/borda',{j.getpixel(q) for q in((0,0),(639,0),(0,639),(639,639),(320,5),(5,320),(600,300))})
