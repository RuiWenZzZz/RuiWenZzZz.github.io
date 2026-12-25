import sys,os,numpy as np; from look import load; from PIL import Image
D='../villain/scene/'; os.makedirs(D,exist_ok=True)
hw,gw=sys.argv[1],sys.argv[2]
enc=lambda x,s=8:(np.clip(x/s,0,1)**(1/3)*255+np.random.rand(*x.shape)-.5).clip(0,255).astype('uint8')
def save(n,a,q=80,w=None):
    im=Image.fromarray(a); 
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(D+n+'.webp',quality=q,method=6)
def tm(x): return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
if hw!='0':
    L={p:load(f'renders/hall_{p}_{hw}.exr') for p in('moon','win','one','two','three')}
    save('hall-moon',enc(L['moon'][0][...,:3],2),88); save('hall-window',enc(L['win'][0][...,:3]),88)
    for p in('one','two','three'): a=L[p][0][...,:3]; save('hall-'+p,enc(a[...,1]),88)
    z=L['moon'][1]; near=np.clip(6/np.maximum(z,1),0,1)**.6; save('hall-depth',(near*255).astype('uint8'),85,960)
    G=np.array([.06,1,.32]); s=L['moon'][0][...,:3]*2+sum(L[p][0][...,1:2]*G for p in('one','two','three'))+L['win'][0][...,:3]*np.array([1,.8,.3]); f=(1-np.exp(-np.minimum(z,140)/170))[...,None]; s=s*(1-f)+f*np.array([.03,.07,.03]); im=Image.fromarray((tm(s*.8)*255).astype('uint8')); im.save(D+'hall.jpg',quality=82)
if gw!='0':
    L={p:load(f'renders/{p}_{gw}.exr') for p in('sky','window','flash')}; W=1920
    save('gate-sky',enc(L['sky'][0][...,:3],1),80,W); save('gate-window',enc(L['window'][0][...,:3],4),80,W); save('gate-flash',enc(L['flash'][0][...,:3],2).mean(-1).astype('uint8'),78,W)
    save('gate-cut',(np.clip(L['sky'][0][...,3],0,1)*255).astype('uint8'),88,W); z=L['sky'][1]; z=np.where(z>1e5,1e5,z); save('gate-depth',(np.clip(1-np.exp(-np.maximum(z-120,0)/500),0,1)*255).astype('uint8'),85,960)
    a=L['sky'][0][...,3:4]; s=L['sky'][0][...,:3]*5+L['window'][0][...,:3]*2.5; f=(1-np.exp(-np.maximum(z-170,0)/420))[...,None]; h=np.linspace(.03,.16,s.shape[0])[:,None,None]*np.array([.5,1,.8]); s=(s*(1-f)+f*h)*a+(1-a)*h; Image.fromarray((tm(s)*255).astype('uint8')).resize((1600,900)).save(D+'gate.jpg',quality=80)
f=Image.open('renders/frame.png'); f.resize((908,683),Image.LANCZOS).save(D+'frame.webp',quality=86,method=6)
os.system(f'ls -la {D}')
