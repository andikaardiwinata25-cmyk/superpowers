import subprocess, json, sys
P = sys.argv[1]
lines = open('kalimat_tts.txt').read().strip().split('\n')
gaps = [0.3, 0.12, 0.02, 0.15, 0.08, 0.15, 0.04, 0.2, 0.2, 0]
t = 0.2; segs = []
sh = lambda c: subprocess.run(c, shell=True, check=True)
for i, l in enumerate(lines, 1):
    sh(f"echo {json.dumps(l)} | python3 -m piper -m {P}/id_ID-news_tts-medium.onnx --length-scale 0.84 -f parts/{i}.wav 2>/dev/null")
    sh(f"ffmpeg -v error -y -i parts/{i}.wav -af silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.12 parts/f{i}.wav")
    d = float(subprocess.check_output(f"ffprobe -v error -show_entries format=duration -of csv=p=0 parts/f{i}.wav", shell=True))
    segs.append([round(t, 3), round(t + d, 3)]); t += d + gaps[i - 1]
print(segs, t)
json.dump(segs, open('timing.json', 'w'))
n = len(lines)
f = " ".join(f"-i parts/f{i}.wav" for i in range(1, n + 1))
dl = ";".join(f"[{i}]adelay={int(s[0]*1000)}:all=1[a{i}]" for i, s in enumerate(segs))
mx = "".join(f"[a{i}]" for i in range(n))
sh(f'ffmpeg -v error -y {f} -filter_complex "{dl};{mx}amix=inputs={n}:normalize=0,apad,atrim=0:30,loudnorm=I=-15:TP=-1.5" -ar 44100 vo.wav')
