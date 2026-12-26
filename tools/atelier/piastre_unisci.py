from PIL import Image; import numpy as np
T='intonaco conci assi coppi ferro foglie roccia marmo selciato terra prato pelo ciuffo erba squame piume'.split(); C=Image.new('RGB',(2048,2048),(128,128,128));H=Image.new('L',(2048,2048),128)
for i,n in enumerate(T): a=Image.open(f'mat/{n}.png'); p=((i%4)*512,i//4*512); C.paste(a.convert('RGB') if 0 else Image.fromarray(np.asarray(a)[...,:3]),p); H.paste(a.getchannel('A'),p)
C.save('mat/piastre.webp',quality=90,method=6);H.save('mat/rilievo.webp',quality=88,method=6)
