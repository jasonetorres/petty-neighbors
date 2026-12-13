# Petty Neighbors

Open the profile portrait to invite a second player. Both devices share a private neighborhood via an unguessable link. Keep it safe, as both players can switch sides. The last neighborhood used on a device opens automatically. The old prototype's local pn3 saves are separate.

Tap the lawn to walk, the house to manage decor, and the mailbox for private neighborhood notes. Use Bag to deploy upgrades. Pranks cost coins and leave a mess until the owner taps it repeatedly. Play a timed game to post a challenge. The other player's next round settles it. Scores are trusted between family members. The daily reset uses UTC.

Use Node 24 or later and npm ci. npm run dev starts Vite with an in-memory save for local play only. npm test runs rule checks. With Chromium at /usr/bin/chromium and the dev server running, node phone.mjs exercises two isolated phone sessions and saves captures to /tmp. Run npx tsc and npm run build before deployment.

Production uses the Vercel function in api/yard.ts with a connected private Blob store and BLOB_READ_WRITE_TOKEN. Each neighborhood is a single JSON object. Concurrent changes use conditional writes and retries. Active clients poll every ten seconds outside rounds.

## Personalization and iOS

Use Build to select a property, place up to 40 pieces from Decor and Nature, erase or undo, then save. The Stylist is under Yard and the player portrait. Visitors see the saved owner on the porch. Styling is free. Jobs pay coins for house upgrades and landscaping. Removed pieces stay in storage. Run node lots.mjs to test chores, mail, pranks and the camera. Run node personalize.mjs against the local server for an automated two-phone check.

In Safari use Share → Add to Home Screen and enable Open as Web App if available. The installed game requires internet. Save Profile → My link privately before installing. If the standalone app opens a new neighborhood, use Profile → Restore to paste the link.

## Houses

Tap House to build or customize an exterior. Select Rooms to lay floors, place partitions and doorways, and furnish the house. The arrow marks the entrance. Walk previews the layout. Return to Edit rooms to save it. Tap a built house to visit. Existing purchased tiers retain their value.

Run node housing.mjs against the development server to test saving through a simulated network failure and walking through a friend's house. Production mutations carry an operation ID so a retry after a dropped response won't charge twice within the last 64 moves.

## Block party

Both people open Social → Go live in the same neighborhood. Direct WebRTC uses a Google STUN lookup and shares connection information with the other phone. Pair only with someone you trust. If a direct path is unavailable, the private Blob relay exchanges recent updates while both apps are foregrounded. Relay positions may lag. The relay function ignores records older than 22 seconds and requests a one-day storage lifetime. Ordinary solo play does not start a live session. Scores are trusted, and simultaneous matches use their own IDs, independent of asynchronous challenges.

Pets includes a free first adoption, feeding and accessories. Build → Lux has four larger yard items. Cup tracks rotating daily jobs, the monthly festival prize and the weekly competition. Resets use UTC, while yard lighting follows the device clock. Choose music and sound under Social. The first daily trio gives the Star jacket and each completed trio awards a random Lux item.

Run node v2.mjs against npm run dev to exercise two isolated phone profiles. The script uses Chromium, waits for a full round, and writes captures to /tmp.
