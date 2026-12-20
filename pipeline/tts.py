import json, sys, os, hashlib, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D="models/"
VOICE=sys.argv[1] if len(sys.argv)>1 else "af_heart"; SPEED=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
N=json.load(open("narration.json")); out={}
SR=24000; LEAD=0.35; GAP=0.28; TAIL=0.8
PAUSE={"intro":{1:.9,2:1.5,3:.5},"parts":{0:.4,1:.8,2:.8,3:1.3},"risks":{1:.8,2:.8,3:.9,4:.4},
 "s1":{1:.9,2:1.1},"s2":{1:.5,2:.8,3:1.1},"s3":{1:.8,2:.7,3:.6,4:1.2},"s4":{0:.8,1:.9,2:1.2,3:1.5},"s5":{1:.4,2:.7,3:1.4,4:.6},
 "s6":{0:1.0,1:1.0},"s7":{0:1.6,1:.7,2:1.0},"s8":{0:1.6,1:1.4,2:1.2},"s9":{0:.5,1:1.0,2:1.2},"s10":{1:1.9,2:1.6,3:1.4},"record":{0:.7,1:1.0}}
os.makedirs("audio/cache",exist_ok=True); k=None
def synth(text):
    global k
    h=hashlib.sha1(f"{VOICE}|{SPEED}|{text}".encode()).hexdigest()[:16]; p=f"audio/cache/{h}.wav"
    if os.path.exists(p): return sf.read(p,dtype="float32")[0]
    if k is None:
        from kokoro_onnx import Kokoro; k=Kokoro(D+"kokoro-v1.0.onnx", D+"voices-v1.0.bin")
    s,sr=k.create(text,voice=VOICE,speed=SPEED,lang="en-us"); assert sr==SR
    s=s.astype(np.float32); a=np.abs(s); idx=np.where(a>0.004)[0]
    s=s[max(0,idx[0]-int(.02*SR)):min(len(s),idx[-1]+int(.08*SR))]
    f=int(.01*SR); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f)
    sf.write(p,s,SR); return s
for sc,cues in N.items():
    buf=[np.zeros(int(LEAD*SR),dtype=np.float32)]; t=LEAD; cs=[]
    for i,(say,show) in enumerate(cues):
        s=synth(say); d=len(s)/SR; g=GAP+PAUSE.get(sc,{}).get(i,0)
        if i==len(cues)-1: g=TAIL+PAUSE.get(sc,{}).get(i,0)
        cs.append({"t0":round(t,3),"t1":round(t+d,3),"text":show}); buf+= [s,np.zeros(int(g*SR),dtype=np.float32)]; t+=d+g
    a=np.concatenate(buf); dur=np.ceil(len(a)/SR*30)/30; n=int(round(dur*SR))
    a=np.concatenate([a,np.zeros(max(0,n-len(a)),dtype=np.float32)])[:n]
    sf.write(f"audio/{sc}.wav",a,SR); out[sc]={"dur":round(dur,4),"frames":int(round(dur*30)),"cues":cs}; print(sc,round(dur,2),flush=True)
json.dump(out,open("cues.json","w"),indent=1)
print("TOTAL",round(sum(v["dur"] for v in out.values()),1))
