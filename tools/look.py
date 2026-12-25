import OpenEXR,numpy as np,sys
from PIL import Image
def load(p):
    c={k:v.pixels for p in OpenEXR.File(p).parts for k,v in p.channels.items()}; rgb=c['ViewLayer.Combined']; z=c['ViewLayer.Depth.Z']
    return np.asarray(rgb,dtype=np.float32),np.asarray(z,dtype=np.float32)
if __name__=='__main__':
