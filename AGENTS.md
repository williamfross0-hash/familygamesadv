# Version 6 development

## Handoff and release workflow

Start all feature work, fixes, art, help updates, and verification in `williamfross0-hash/familygamesadv` on `main`. This is the Family Games development repository. Publish the development site at the end of the work and verify its GitHub Pages deployment.

When the user says **sync work**, bring the current production site in `williamfross0-hash/familyrummykube` up to date with the verified development site, including game scripts, art, rules and fixes. Preserve production release labeling and previous release branches. Update the appropriate release branch and production `main`, publish the production site, and verify the live release.

Production 5.8 is published from `main` and recorded on `version-5.8-final`.

Version 3 Final is preserved in `williamfross0-hash/familyrummykube` on `version-3-final`.

Version 2 Final is preserved in `williamfross0-hash/familyrummykube` on `version-2-final` at commit `99a914dd9634b1ce32c49938b0288633a9caada2`.

The compact startup pack and `game-playerbacks.bundle.txt` decode to the same HTML. When replacing that source HTML, regenerate both packs. The compact format is gzip of the original HTML bytes, encrypted with the existing AES-GCM key and a fresh random 12-byte IV prefixed to the ciphertext. Update the fingerprinted filename and SHA-256 integrity value in `unlock.js` and its cache version in `index.html`. Changes to separate game scripts do not require repacking.

## Help documentation

Every request to update Help or help docs includes the illustrated player guide. Keep the receiving labels in Controls, Features and the guide aligned with the game. Update the saved Family-Games-Illustrated-Player-Guide.pdf and publish its current web copy at the repository root alongside the in-game rules, Features and Controls. Keep all pages, links, bookmarks, illustrations and instructions in sync. Refresh the PDF version query on both links in unlock.js and bump the loader query in index.html. Test the Help selector, preview, open and download links on the deployed site. Include the PDF when syncing to production and check release labels and site links for the destination.

## Visual acceptance

Always visually test changes that affect a player-facing interface, artwork, animation or gameplay. Open the normal Family Games interface on the exact staged or deployed build. Exercise the changed path with normal inputs and inspect the visible result in the browser, or inspect screenshots or video from that session. Unit tests, computed styles, fixture-only evidence and pixel comparisons can support this inspection. Record the actual entry, viewport and visible result in the project checkpoint. A natural deal is required for reproductions reported during normal play.
