#!/usr/bin/env python3
"""Compõe o vídeo final 1080x1920: quadro (slide) em cima, avatar num retângulo embaixo.
Os cortes entre quadros vêm dos tempos de cada cena (cenas.json: lista de durações em s).
Uso: python3 compor.py avatar.mp4 cenas.json saida.mp4
"""
import json, subprocess, sys
from pathlib import Path

D = Path(__file__).parent
avatar, cenas, saida = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
quadros = sorted((D / "quadros").glob("*.png"))
assert len(quadros) == len(cenas), (len(quadros), len(cenas))

# máscara de cantos arredondados para o avatar (700x680, raio 36) + borda ouro
W, H, R = 700, 680, 36
subprocess.run(["convert", "-size", f"{W}x{H}", "xc:none", "-fill", "white",
                "-draw", f"roundrectangle 0,0,{W-1},{H-1},{R},{R}", str(D / "mascara.png")], check=True)
subprocess.run(["convert", "-size", f"{W+8}x{H+8}", "xc:none", "-fill", "#B08A4F",
                "-draw", f"roundrectangle 0,0,{W+7},{H+7},{R+4},{R+4}", str(D / "borda.png")], check=True)

ins, f = [], []
t = 0.0
for i, (q, dur) in enumerate(zip(quadros, cenas)):
    ins += ["-loop", "1", "-t", f"{dur:.3f}", "-i", str(q)]
n = len(quadros)
ins += ["-i", avatar, "-i", str(D / "mascara.png"), "-i", str(D / "borda.png")]
a, m, b = n, n + 1, n + 2
f.append("".join(f"[{i}:v]fps=30,format=rgba[q{i}];" for i in range(n)) +
         "".join(f"[q{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[fundo]")
# avatar 1:1 → cobre 700x680 com foco no rosto
f.append(f"[{a}:v]fps=30,scale={W}:-1,crop={W}:{H}:0:(ih-{H})*0.25,format=rgba[av0]")
f.append(f"[av0][{m}:v]alphamerge[av]")
f.append(f"[fundo][{b}:v]overlay=186:1196[f1]")
f.append(f"[f1][av]overlay=190:1200:shortest=1,format=yuv420p[v]")
cmd = ["ffmpeg", "-y", *ins, "-filter_complex", ";".join(f), "-map", "[v]", "-map", f"{a}:a",
       "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "192k",
       "-movflags", "+faststart", saida]
subprocess.run(cmd, check=True)
print("ok", saida)
