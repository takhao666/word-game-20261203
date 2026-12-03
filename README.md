# word-game-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/takhao666/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/takhao666/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Letterlink** — the word-chain game where every word has to earn its place. The game hands you a start word; each word you play must start with the **last letter** of the word before it **and** belong to the category on show. The category shifts every 3 good words, so the same letter keeps asking for something new. You have 90 seconds, longer words score more (10 points per letter), and good words in a row build a combo multiplier up to ×5 — one bad word breaks it and tells you exactly why. Stuck on a letter with no word in the category? The once-a-round fresh-start lifeline hands you a new word.

Play it with your keyboard (type, Enter to play) or your mouse (on-screen keys and buttons). No install, no network: plain static files under `game/`, all words built in.

## Run it

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Screenshots: `screenshots/1-how-to-play.jpg` is the cover (rules and controls), `2-round-in-progress.jpg` a round in play, `3-round-results.jpg` the end of a round. The `?shot=start|play|end&seed=N` query stages each scene deterministically.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
