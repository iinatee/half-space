<p align="center"><img src="assets/icon-192.png" width="96" alt=""></p>

<h1 align="center">Half-Space</h1>

<p align="center">A tactics, squad and scouting board for <b>Football Manager 27</b>.<br>
Load your save in the browser and see your tactic, your squad and the whole football world from it.</p>

<p align="center"><a href="https://iinatee.github.io/half-space/"><b>Open Half-Space</b></a></p>

![Tactics view](docs/tactics.png)

## What it does

Choose your `.fm` save file and Half-Space reads it in the browser. Nothing is uploaded: the file never leaves your computer.

**Tactics**
- Your tactics come straight from the save: formation, roles, team instructions and player instructions, in and out of possession.
- See the shape in each phase (build-up, progression, final third), in possession, out of possession, both, or combined.
- Each player's effectiveness in his role, drag players to change the shape, and copy the tactic out.

**Team**
- Season summary, next match with a win/draw/lose estimate, and whether the tactic is working against expectation.
- How you play compared with teams at your level, and whether the numbers match the instructions you've set.
- Recommended squad planner: a first choice, a backup and a development option for every position, a verdict on each, and scouted players who would improve the weak ones.

**Data hub**
- League tables, results and top scorers for every competition in the save.
- Player statistics, and side-by-side player comparisons.

**Scouting**
- Search the whole database with filters for age, position, foot, ability, effectiveness in your tactic and this season's numbers.
- Presets: hidden gems, wonderkids, bargains, loan targets, proven performers, ready now.
- A shortlist, upgrades for your XI, players similar to one you pick, and youth prospects at other clubs.

| Team | Data hub | Scouting |
|---|---|---|
| ![Team](docs/team.png) | ![Data hub](docs/hub.png) | ![Scouting](docs/scout.png) |

## Using it

1. Open **[iinatee.github.io/half-space](https://iinatee.github.io/half-space/)** in Chrome or Edge on a computer.
2. Press **Choose save file (.fm)** and pick your save. On Windows they're in
   `Documents\Sports Interactive\Football Manager 27\games\`.
3. Reading a save takes from a few seconds to a minute or so, depending on its size.

What it reads is kept in your browser, so the board opens with your save next time. Load the save again whenever you want it up to date.

Chrome and Edge can install it as an app (the install icon in the address bar). It then opens in its own window and works offline once it has been opened.

### Notes

- Built for FM27. Saves from other versions won't read.
- Very large saves need a fair amount of memory; a desktop browser is best.
- Hidden values (current and potential ability) are read from the save. If you'd rather not see them, don't look at those columns.

## Running it yourself

It's a static site with no build step. Serve the folder with any web server, for example:

```
python -m http.server 8000
```

then open `http://localhost:8000`. (Opening `index.html` straight from disk also works, without offline support.)

```
index.html             the page
css/app.css            styles
js/app.js              the app: save reader, tactics board, team, data hub, scouting
js/vendor/fzstd.js     Zstandard decompression (fzstd, MIT)
assets/                logo and icons
sw.js                  offline support
```

## Disclaimer

Half-Space is an unofficial fan project. It is not affiliated with or endorsed by Sports Interactive or SEGA. Football Manager is a trademark of Sports Interactive. The save format was worked out independently; it may stop reading saves after a game update until it's updated.

## Licence

MIT. See [LICENSE](LICENSE). Bundles [fzstd](https://github.com/101arrowz/fzstd) (MIT).
