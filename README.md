# Chess Gym v1.0.4
Static, installable chess training app for GitHub Pages. No build step or backend.
## Upload
1. Extract the ZIP. Upload the **contents** (index.html, openings.html, mates.html, assets/, etc.) to the root of a GitHub repository. Keep the filenames and assets directory intact.
2. In repository Settings → Pages, select Deploy from a branch, main, / (root), then Save.
3. After Pages builds, open the published HTTPS URL on your phone in Chrome. Wait until Settings says offline files are ready. In Chrome's menu choose Add to Home screen / Install app when available. On subsequent launches, the app works offline.
4. Before leaving the old opening trainer, use Backup all progress. In Chess Gym → Openings → Restore all progress, select that JSON backup. Confirm the four profiles (Dad/James, White/Black). If on the same web origin, existing progress may already be available. Local HTML/Telegram and different origins cannot automatically share storage.

## Contents
- Openings: v26 with 51 White and 50 Black training lines (50 White core + 1 optional; 49 Black core + 1 optional), annotation arrows, and unchanged progress storage keys.
  - Added 7 core White Open Games lines (1.e4 e5), plus a separately grouped optional Legal's Mate tactic.
  - Added 2 Black Ruy Lopez lines and 2 Black Veresov lines.
  - Existing chapters remain in their original order; all additions are appended. Existing Dad/James progress indices are unchanged.
  - Black Three Knights source chapter 40 is appended as core and chapter 39 as optional. Four Knights chapter 41 remains reference-only. Sicilian/Caro-Kann extensions and other unreviewed branches are not imported.
- Mates: v7 with the 74 offline exercises, saved active session, and separate Dad/James sessions.
- Tactics and Endgames are future features.
- The home screen profile is shared with the opening trainer; the mate trainer uses the profile selected before entering it.
- No user data is sent to GitHub or a server. Progress stays in browser storage; back up opening progress regularly.

## Updating
Keep the same repository and Pages address to retain progress. Replace only changed files, preserving filenames and local storage keys. Bump VERSION in sw.js whenever app files change (all core files are cached together). Commit and push; after the new service worker installs, close and reopen the installed app to load the update. No need to reinstall. Keep a copy of the previous release.

## v1.0.2 icon refresh (retained in v1.0.3)

Copy all contents into the existing repository root, replacing existing files. Commit and push. The manifest ID, start URL, scope and local-storage keys are unchanged. Versioned icons and manifest bypass old cache entries; the old manifest URL is also updated for existing installations. Close and reopen while online; Android may refresh the launcher icon later. Keep your opening progress backup, and do not clear site data.


## v1.0.3 selective Opening Trainer update

The Opening Trainer adds only the approved new material. The new families are separate in the chapter library and are set to zero lines by default in mixed sessions, so they do not enter a session unless selected. The Legal's Mate chapter is in its own optional-tactics group.

The four-profile progress backup restore now accepts an older backup when its White and Black chapter lists exactly match the beginning of the expanded trainer. Existing records keep their original chapter indices; added chapters begin untested. Restoring still replaces all four profiles, so keep the backup safe.

Upload the ZIP contents to the same GitHub repository root and Pages address. Keep the same origin and do not clear site data. The service worker cache is bumped to v1.0.3; close and reopen the installed app while online after deployment.

## v1.0.4 Three Knights import correction

- Black source chapter 40: core drill ending at 13...O-O; demonstrates the bishop pin and kingside pawn damage.
- Black source chapter 39: optional alternative ending at 9...Bh3; demonstrates the punishment of premature Ng5.
- Source chapter 41: external reference only, through 10...O-O; linked in the core chapter introduction. The unusual 2.a3 move order is not a complete answer to the standard Four Knights.
- Optional chapters (including the existing White Legal's Mate) remain available by direct selection and explicit family selection. They are excluded from automatic sessions, due and untested bulk selections, and core coverage. Existing progress records are preserved.
- The v1.0.3 backup remains compatible. Upload to the same origin and refresh while online; the service worker cache is now v1.0.4.
