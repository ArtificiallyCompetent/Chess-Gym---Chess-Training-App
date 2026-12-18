#!/usr/bin/env python3
"""Fetch the pinned upstream browser build and verify release SHA-256 digests."""
from pathlib import Path
from urllib.request import urlopen, Request
from hashlib import sha256
import os
ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / 'engine'
BASE = 'https://github.com/nmrugg/stockfish.js/releases/download/v18.0.0/'
FILES = {'stockfish-18-lite-single.js': '2278005057f381491f1c9bb3e44c9f5920b3a00bef9759e33cc6582769a1f1fe', 'stockfish-18-lite-single.wasm': 'a8fbc05ec6920b56d7485826dcb02c5ffd2826bcbf751cf973046f237a9096f1'}
DEST.mkdir(exist_ok=True)
for name,digest in FILES.items():
    path = DEST / name
    if path.exists() and sha256(path.read_bytes()).hexdigest() == digest:
        print('Already verified:', name); continue
    with urlopen(Request(BASE+name, headers={'User-Agent':'ChessGym-engine-installer'}), timeout=90) as response:
        data = response.read()
    if sha256(data).hexdigest() != digest: raise SystemExit('Checksum mismatch: '+name)
    temp = path.with_suffix(path.suffix+'.tmp'); temp.write_bytes(data); os.replace(temp,path)
    print('Installed and verified:',name)
