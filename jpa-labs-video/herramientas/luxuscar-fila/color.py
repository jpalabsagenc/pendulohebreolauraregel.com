import cv2,numpy as np
def grado(f):  # aspecto de cámara: negros levantados, luces suaves, naranja contenido
    f=np.clip(f,0,255)/255.
    l=(f@np.array([.114,.587,.299],'f4'))[...,None]
    f=l+(f-l)*.86
    f=.035+f*.945
    f=np.where(f>.72,.72+(f-.72)*.8,f)
    s=(1-l)**2
    f=f+s*np.array([.012,.004,-.006],'f4')
    f=f*np.array([1.05,1.0,.965],'f4')
    return np.clip(f*255,0,255)
def bordes(f):
    g=cv2.cvtColor(np.clip(f,0,255).astype('u1'),cv2.COLOR_BGR2GRAY);g=cv2.bilateralFilter(g,7,40,7)
    e=np.hypot(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1));return np.clip(e/190,0,1)
