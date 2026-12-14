# Chess Gym v1.2.0 — development baseline

Merged from GitHub main snapshot 41829bf63b84525fa90520957cb99781363c2bde and Chess_Gym_v1_0_11_Bishops_Opening_Revised (1).zip.

- Openings: exact v1.0.11 trainer (61 White and 47 Black playable chapters), original 87 chapters remain at identical indices, with identical move data and annotations. Includes revised Bishop’s Opening, e4 e5 additions and Mark chapter untested.
- Tactics: v1.1.3 with 14,326 puzzles, retry/review and sound settings, unchanged.
- Mates: unchanged. App icons, manifests, profile storage keys and site address unchanged.
- Homepage coverage now counts 61 White and 47 Black chapters. Service worker cache bumped to v1.2.0, retaining tactics and puzzle-bank cache entries.
- Existing v1.0.11 rollback archive migration retained; it can archive out-of-range historical records from older incompatible imports if not previously run. Keep progress backups.

## Future development
Use latest GitHub main (or a fresh ZIP of it) as the authoritative source, not an old ZIP or previous chat. Compare changes and preserve unrelated modules, puzzle-bank.js, progress storage and cache paths. Prefer module-specific patches; bump the service-worker version and verify changes against latest repository. Never overwrite an expanded puzzle library with a starter library. Before moving chapter indices, explicitly migrate progress by stable identity and verify compatibility. Do not commit personal progress backups.
