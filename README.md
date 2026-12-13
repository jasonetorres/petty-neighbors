# Petty Neighbors

Open the profile portrait to invite a second player. Both devices share a private neighborhood via an unguessable link. Keep it safe, as both players can switch sides. The last neighborhood used on a device opens automatically. The old prototype's local pn3 saves are separate.

Tap the lawn to walk, the house to manage decor, and the mailbox for The Petty Post. Use Bag to deploy upgrades. Pranks cost coins and leave a mess until the owner taps it repeatedly. Play a timed game to post a challenge. The other player's next round settles it. Scores are trusted between family members. The daily reset uses UTC.

Use Node 24 or later and npm ci. npm run dev starts Vite with an in-memory save for local play only. npm test runs rule checks. With Chromium at /usr/bin/chromium and the dev server running, node phone.mjs exercises two isolated phone sessions and saves captures to /tmp. Run npx tsc and npm run build before deployment.

Production uses the Vercel function in api/yard.ts with a connected private Blob store and BLOB_READ_WRITE_TOKEN. Each neighborhood is a single JSON object. Concurrent changes use conditional writes and retries. Active clients poll every ten seconds outside rounds.
