# QOS Play transfer bundle — operation-independence branch

Mirrors the branch layout. Copy `qos-play/` contents into the branch's existing
`qos-play/` folder WITHOUT touching `qos-play/creator-lab.html` (ChatGPT's work).

- `qos-play/QOS-PLAY-DEVELOPMENT-REPORT-DEC27.md` — development report
- `qos-play/prototype/` — core.js, battle-rap.js, server.mjs, schema.sql,
  index.html, and core/battle-rap/server test suites

Preserved: standalone $0.25 candidate (pending PayPal Micropayments approval),
$1 standard 24h pass, premium excluded from pass.
Added: placeholder premium battle rap $1 matchup, configurable split after
fees (demo 50/50 creator/QOS), creator-owned/paid external hosting, sandbox
checkout + HMAC-verified webhook + short-lived server-minted playback tokens.
No league/promoter/battler participation is implied; content is placeholder.

Tests (node, zero deps): core.test.mjs, battle-rap.test.mjs, server.test.mjs — all pass.
No live deployment, spending, or live transactions.
