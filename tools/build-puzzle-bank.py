#!/usr/bin/env python3
"""Stream the official CC0 Lichess export, sample by difficulty, verify, and package.
Uses only Python stdlib, Node.js, and zstd (for the compressed export).
Does not send or read any user progress. Run from any directory.
"""
import argparse, collections, csv, hashlib, heapq, io, json, pathlib, random, re, subprocess, tempfile, zipfile
ROOT=pathlib.Path(__file__).resolve().parent.parent
BANDS=[(400,550,1600,.22),(550,700,1600,.48),(700,850,1600,.6),(850,1000,1600,.6),(1000,1150,1000,.55),(1150,1300,1000,.55),(1300,1450,1000,.55),(1450,1600,1000,.55),(1600,1750,1000,.55),(1750,1900,1000,.55),(1900,2050,600,.5),(2050,2200,600,.5),(2200,2500,600,.5)]
SOURCE='https://database.lichess.org/lichess_db_puzzle.csv.zst'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('input',type=pathlib.Path,help='Official CSV or CSV.zst export')
parser.add_argument('--output',type=pathlib.Path,default=ROOT/'built-library')
parser.add_argument('--html',type=pathlib.Path,default=ROOT/'tactics.html',help=argparse.SUPPRESS)
parser.add_argument('--allow-small',action='store_true',help='Permit tiny source for local smoke testing only')
a=parser.parse_args(); a.output.mkdir(parents=True,exist_ok=True)
html=a.html.read_text(encoding='utf-8');pilot=json.loads(re.search(r'<script id="puzzles"[^>]*>(.*?)</script>',html,re.S).group(1));pilot_ids={p['id'] for p in pilot}
# Keep bounded candidate heaps, weighted toward well-reviewed puzzles with stable ratings.
rng=random.Random(728316);heaps=collections.defaultdict(list);total=0;eligible=0
process=None
if a.input.suffix=='.zst':
    process=subprocess.Popen(['zstd','-dc',str(a.input)],stdout=subprocess.PIPE)
    stream=io.TextIOWrapper(process.stdout,encoding='utf-8',newline='')
else: stream=a.input.open(encoding='utf-8-sig',newline='')
with stream:
    reader=csv.DictReader(stream)
    required={'PuzzleId','FEN','Moves','Rating','RatingDeviation','Popularity','NbPlays','Themes'}
    if not required.issubset(reader.fieldnames or []):raise SystemExit('Wrong CSV headers. Use the official Lichess puzzle export.')
    for row in reader:
        total+=1
        if total%1000000==0:print(f'Scanned {total:,} rows',flush=True)
        try:
            pid=row['PuzzleId'];rating=int(row['Rating']);rd=int(row['RatingDeviation']);pop=int(row['Popularity']);plays=int(row['NbPlays']);themes=row['Themes'].split();moves=row['Moves'].split();fen=row['FEN']
        except (KeyError,ValueError,AttributeError):continue
        if pid in pilot_ids or not re.fullmatch(r'[0-9A-Za-z]{5}',pid) or rating<400 or rating>=2500 or len(moves)<2 or len(moves)%2 or 'veryLong' in themes or pop<40 or plays<15 or rd>180:continue
        if rating<550 and len(moves)>2:continue
        if 550<=rating<1000 and len(moves)>4:continue
        bi=next((i for i,(lo,hi,_,_) in enumerate(BANDS) if lo<=rating<hi),None)
        if bi is None:continue
        category='mate' if 'mate' in themes else 'material'
        quality=2 if pop>=80 and plays>=100 and rd<=100 else 1 if pop>=65 and plays>=50 and rd<=130 else 0
        eligible+=1
        entry=(quality,rng.random(),total,{'id':pid,'rating':rating,'themes':themes,'fen':fen,'moves':moves})
        heap=heaps[(bi,category)];cap=BANDS[bi][2]*2
        if len(heap)<cap:heapq.heappush(heap,entry)
        elif entry[:3]>heap[0][:3]:heapq.heapreplace(heap,entry)
if process is not None and process.wait()!=0:raise SystemExit('Could not fully decompress database')
print(f'Scanned {total:,}; {eligible:,} eligible',flush=True)
# Sort best tier first, then random. Verify in a single Node process to avoid repeated startup.
ordered=[];byid={};groups=collections.defaultdict(list)
for group,heap in sorted(heaps.items()):
    for _,_,_,p in sorted(heap,reverse=True):
        if p['id'] in byid:continue
        ordered.append(p);byid[p['id']]=group
with tempfile.TemporaryDirectory() as tmp:
    raw=pathlib.Path(tmp)/'candidates.json';verified=pathlib.Path(tmp)/'verified.json'
    raw.write_text(json.dumps(pilot+ordered,separators=(',',':')),encoding='utf-8')
    subprocess.run(['node',str(ROOT/'tools/validate-puzzles.mjs'),str(a.html),str(raw),str(verified)],check=True)
    vals=json.loads(verified.read_text())
known={sig for p,sig in vals if p['id'] in pilot_ids}
for p,sig in vals:
    if p['id'] in pilot_ids:continue
    groups[byid[p['id']]].append((p,sig))
selected=[];counts=[]
for bi,(lo,hi,target,nonmate_ratio) in enumerate(BANDS):
    band=[];used=set()
    def take(items,n):
        if n<=0:return
        for p,sig in items:
            if n<=0:break
            if p['id'] in used or sig in known:continue
            band.append(p);used.add(p['id']);known.add(sig);n-=1
    non=groups[(bi,'material')];mate=groups[(bi,'mate')];n=round(target*nonmate_ratio)
    take(non,n);take(mate,target-n)
    take(non,target-len(band));take(mate,target-len(band))
    selected.extend(band);counts.append((lo,hi,len(band),sum('mate' not in p['themes'] for p in band)))
for lo,hi,c,non in counts:print(f'{lo:4}–{hi-1:4}: {c:5} puzzles ({non} non-mates)')
if not a.allow_small and (len(selected)<5000 or any(c<100 for lo,hi,c,n in counts if hi<=1000) or sum(n for lo,hi,c,n in counts if hi<=1000)<200):
    raise SystemExit('Expansion too small or insufficient easy material puzzles; no update created.')
# The original 126 IDs are always retained by the app so old runs and history still work.
selected.sort(key=lambda p:(p['rating'],p['id']))
compact=json.dumps(selected,separators=(',',':'),ensure_ascii=True).replace('</','<\\/')
version=hashlib.sha256(compact.encode()).hexdigest()[:10]
js='/* Lichess open puzzle database (CC0): '+SOURCE+' */\nglobalThis.CHESS_GYM_EXTRA_PUZZLES = '+compact+';\n'
(a.output/'puzzle-bank.js').write_text(js,encoding='utf-8')
sw=(ROOT/'sw.js').read_text(encoding='utf-8');sw,n=re.subn(r"const VERSION='[^']+';",f"const VERSION='v1.1.2-bank-{version}';",sw,count=1)
if n!=1:raise SystemExit('Service worker version not found')
(a.output/'sw.js').write_text(sw,encoding='utf-8')
summary='Chess Gym puzzle expansion\nSource: '+SOURCE+' (CC0)\nNew verified puzzles: '+str(len(selected))+'\nOriginal starter IDs retained: '+str(len(pilot))+'\nTotal: '+str(len(selected)+len(pilot))+'\n\nRating band | new puzzles | non-mates\n'+'\n'.join(f'{lo}-{hi-1}: {c} | {non}' for lo,hi,c,non in counts)+'\n\nCopy puzzle-bank.js and sw.js into the existing repository root, replacing both files. Commit and push. Do not replace other files.\n'
(a.output/'Library-summary.txt').write_text(summary,encoding='utf-8')
# A standalone preview using the exact same data, for local testing without GitHub.
standalone=html.replace('<script src="./puzzle-bank.js"></script>','<script>'+js+'</script>').replace('<script defer src="./gym.js"></script>','')
standalone=re.sub(r'<link rel="(?:manifest|icon)"[^>]+>','',standalone).replace('<a href="./index.html">← Chess Gym</a>','<span>Chess Gym · Standalone test</span>')
(a.output/'Puzzle_Rush_Expanded_Test.html').write_text(standalone,encoding='utf-8')
print(summary,flush=True)
