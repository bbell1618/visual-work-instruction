#!/bin/bash
set -e
cd "$(dirname "$0")"
ORDER="intro parts risks s1 s2 s3 s4 s5 s6 s7 s8 s9 s10 record"
PUB=out/pub; mkdir -p "$PUB/clips" "$PUB/stills" out/tmp
AF="loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000"
# step clips with voice
for s in s1 s2 s3 s4 s5 s6 s7 s8 s9 s10; do
  ffmpeg -y -loglevel error -i out/clips/$s.v.mp4 -i audio/$s.wav -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -b:a 112k -ac 1 -shortest -movflags +faststart $PUB/clips/$s.mp4
done
# training film: join video without re-encoding, join audio, mux once
: > out/tmp/v.txt; : > out/tmp/a.txt
for s in $ORDER; do echo "file '../clips/$s.v.mp4'" >> out/tmp/v.txt; echo "file '../../audio/$s.wav'" >> out/tmp/a.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i out/tmp/v.txt -c copy out/tmp/all.v.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i out/tmp/a.txt -c:a pcm_s16le out/tmp/all.wav
ffmpeg -y -loglevel error -i out/tmp/all.v.mp4 -i out/tmp/all.wav -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -b:a 128k -ac 1 -movflags +faststart $PUB/training.mp4
# posters
for s in s1 s2 s3 s4 s5 s6 s7 s8 s9 s10; do d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/clips/$s.v.mp4); t=$(python3 -c "print(round($d*0.62,2))")
  ffmpeg -y -loglevel error -ss $t -i out/clips/$s.v.mp4 -frames:v 1 -vf scale=1280:720 -q:v 3 $PUB/stills/poster_$s.jpg; done
ffmpeg -y -loglevel error -ss 2.0 -i out/clips/intro.v.mp4 -frames:v 1 -q:v 3 $PUB/stills/poster.jpg
# stills
for f in out/stills/*.jpg; do b=$(basename $f); case $b in hero*|exploded*|s4_gauge*) ffmpeg -y -loglevel error -i $f -q:v 3 $PUB/stills/$b;; *) ffmpeg -y -loglevel error -i $f -vf scale=1280:720 -q:v 4 $PUB/stills/$b;; esac; done
# captions
python3 - <<'PY'
import json
C=json.load(open('cues.json')); order="intro parts risks s1 s2 s3 s4 s5 s6 s7 s8 s9 s10 record".split()
def ts(t): h=int(t//3600); m=int(t%3600//60); s=t%60; return f"{h:02d}:{m:02d}:{s:06.3f}"
off=0; out=["WEBVTT",""]
for k in order:
    for q in C[k]['cues']: out+= [f"{ts(q['t0']+off)} --> {ts(q['t1']+off+0.3)}", q['text'], ""]
    off+=C[k]['dur']
open('out/pub/training.vtt','w').write("\n".join(out))
print('total',round(off,2))
PY
du -sh $PUB $PUB/training.mp4 $PUB/clips; ffprobe -v error -show_entries format=duration -of csv=p=0 $PUB/training.mp4
