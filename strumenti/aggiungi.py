#!/usr/bin/env python3
"""Modalità autonoma: registra un capitolo già scritto in testi/NN_capNN.txt.
Uso (dalla cartella del progetto):
  python3 strumenti/aggiungi.py NN "riepilogo per la bibbia" ["Titolo|sottotitolo"]
Fa: riga in testi/indice.txt, Manoscritto + pagina di lettura, riga nella bibbia (sez. 11),
[SCRITTO] in scaletta, prossimo capitolo in CLAUDE.md, commit e push.
"""
import sys, re, subprocess, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
n = int(sys.argv[1]); riepilogo = sys.argv[2]
titolo = sys.argv[3] if len(sys.argv) > 3 else f"Capitolo {n}|"
fname = f"{n:02d}_cap{n:02d}.txt" if titolo.startswith("Capitolo") else sys.argv[4]
assert os.path.exists(f"testi/{fname}"), fname
idx = open("testi/indice.txt").read()
riga = f"{titolo}|{fname}"
if riga not in idx:
    open("testi/indice.txt", "a").write(("" if idx.endswith("\n") else "\n") + riga + "\n")
subprocess.run(["node", "manoscritto.js"], cwd="strumenti", check=True)
parole = len(open(f"testi/{fname}").read().split())
b = open("bibbia.md").read()
b += f"- **Cap. {n}** ({parole} parole): {riepilogo}\n"
open("bibbia.md", "w").write(b)
s = open("scaletta.md").read()
s = re.sub(rf"^(\*\*{n}\. [^*]+\*\* · [^—\n]*?)( —)", lambda m: m.group(1) + ("" if "[SCRITTO]" in m.group(1) else " · [SCRITTO]") + m.group(2), s, count=1, flags=re.M)
open("scaletta.md", "w").write(s)
c = open("CLAUDE.md").read()
c = re.sub(r"\*\*Prologo, Capitoli 1–\d+\*\*", f"**Prologo, Capitoli 1–{n}**", c)
c = re.sub(r"- \*\*Prossimo pezzo da scrivere: [^*]+\*\*", f"- **Prossimo pezzo da scrivere: Capitolo {n+1}**" if n < 72 else "- **Prossimo pezzo da scrivere: Epilogo**", c)
open("CLAUDE.md", "w").write(c)
subprocess.run(["git", "add", "-A"], check=True)
subprocess.run(["git", "commit", "-qm", f"Capitolo {n} scritto (modalità autonoma)\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_018SSBYMXUX15q8o59RFSUDV"], check=True)
for i in range(4):
    if subprocess.run(["git", "push", "-q", "origin", "claude/peaceful-noether-6rgc3x"]).returncode == 0:
        break
print("ok", n, parole)
