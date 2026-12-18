# Chess Gym v1.2.0 — development baseline

Merged from GitHub main snapshot 41829bf63b84525fa90520957cb99781363c2bde and Chess_Gym_v1_0_11_Bishops_Opening_Revised (1).zip.

- Openings: exact v1.0.11 trainer (61 White and 47 Black playable chapters), original 87 chapters remain at identical indices, with identical move data and annotations. Includes revised Bishop’s Opening, e4 e5 additions and Mark chapter untested.
- Tactics: v1.1.3 with 14,326 puzzles, retry/review and sound settings, unchanged.
- Mates: unchanged. App icons, manifests, profile storage keys and site address unchanged.
- Homepage coverage now counts 61 White and 47 Black chapters. Service worker cache bumped to v1.2.0, retaining tactics and puzzle-bank cache entries.
- Existing v1.0.11 rollback archive migration retained; it can archive out-of-range historical records from older incompatible imports if not previously run. Keep progress backups.

## Future development
Use latest GitHub main (or a fresh ZIP of it) as the authoritative source, not an old ZIP or previous chat. Compare changes and preserve unrelated modules, puzzle-bank.js, progress storage and cache paths. Prefer module-specific patches; bump the service-worker version and verify changes against latest repository. Never overwrite an expanded puzzle library with a starter library. Before moving chapter indices, explicitly migrate progress by stable identity and verify compatibility. Do not commit personal progress backups.

## v1.3.0 mate audit candidate (based on 5528383ecbf45232cd12c6a155d5021670cb0750)
- All 74 starting positions and identities retained. 73 exhaustively searched for shortest forced mates; Smothered Mate #4 remains pending exhaustive search and is explicitly labelled. All 74 trees passed legal-move, all-defence and checkmate-leaf validation. See `tools/mate-audit-results.json`.
- The corrected trees accept all shortest continuations at each audited attacker position. Original Lichess PGNs are retained for attribution and annotations, not treated as the solution authority.
- Engine integration targets Stockfish.js 18 Lite single-threaded, but engine binaries are not bundled: direct downloads were blocked in the development environment. The optional engine client passed a mocked UCI exchange, not a real WASM execution. Install via the read-only GitHub Actions workflow or `python3 tools/install-stockfish.py`. See `engine/README.md`.
- No changes to opening/tactics data, indices, profile keys or site URL. Mate sessions on obsolete branches retain completed puzzle IDs; unfinished obsolete branches restart only their current puzzle, with old session backed up under the existing profile key plus `_pre_v130_audit`.
- Audit tools: `node tools/audit-mates.cjs mates.html ZERO_BASED_INDEX TIME_LIMIT_MS`; faster C++ variant: `g++ -O3 -std=c++17 tools/audit-mates-fast.cpp -o mate-audit` then `./mate-audit 'FEN' MAX_PLIES`. `node tools/verify-mate-trees.cjs` independently validates stored branches against the trainer's move generator.
