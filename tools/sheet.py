# python tools/sheet.py <prefix> <frames...> -> out/<prefix>.jpg
import sys
from PIL import Image
p,*fs=sys.argv[1:]; k=432 if len(fs)<=5 else 360; h=k*16//9; c=min(6,len(fs)); r=-(-len(fs)//c)
W=Image.new('RGB',(c*k,r*h))
for i,f in enumerate(fs): W.paste(Image.open(f'out/stills/{p}_{f}.jpg').resize((k,h)),((i%c)*k,(i//c)*h))
W.save(f'out/{p}.jpg',quality=90)
