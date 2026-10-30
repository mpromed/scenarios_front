# Ozon scenarios

This branch is the dedicated public scenario frontend for OzonGame. The normal
platform frontend is maintained separately. No iframe postMessage transport,
JWT bootstrap or parent review navigation is used in this edition.

The game opens `/ozon_scenarios/index.html#/game/414/?is_game=true&...` with
`game_uid`, `game_quest`, `game_attempt` and `game_backend` in the hash query.
The game creates the opaque attempt on its own backend before opening the frame.
Scenario 414 corresponds to material 10, and 415 to material 11. They use final internal steps 200 and 300, respectively. The backend also checks these bindings.

On reaching the final step the player posts `phase: final-step` to
`/api/quests/complete`. The backend durably marks completion and grants 10
crystals once. The final summary remains visible. The Finish button posts
`phase: finish`; the game reads the marker from `/api/quests/status` and closes
the frame. Network failures show a retry control and retry automatically.
Existing rewards are preserved, and replays do not grant more crystals.

Build with `VITE_BASE_URL=https://dev2.med-game.ru/api/v1/ npm run build`.
Deploy `dist/` into `/ozon_scenarios/`, uploading assets before index.html.
Do not deploy this edition over the shared `/scenario/` platform player.
Tests: `node --test src/Services/gameQuestBackend.test.mjs`.

The callback records a browser's final-step transition; it does not independently
validate each answer on the scenario content server.
