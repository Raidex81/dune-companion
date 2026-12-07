# Dune Companion

An unofficial companion for **Dune: Awakening**, for Windows and macOS. It used to be a page
inside [Riftgate](https://github.com/Raidex81/riftgate), and is now its own app. Riftgate opens it
from its Dune: Awakening shortcut, and lists it in Applications.

![The Dune Companion: weapons ranked by sustained damage, from the Dune: Awakening Community Wiki](screenshots/weapons.jpg)

- **Builds** on an equipment screen like the game's: the eight-slot wheel, your gear in two columns
  and on the character. Save as many as you like. Hover a piece for its stats, and its hammer for
  what it takes to craft.
- **What to farm** for a whole build, down to the raw materials and where to find them, and **where
  each piece comes from**: the dungeons and wrecks a Unique's schematic drops in (with the chance),
  the Exchange, or the tier and Intel to research it.
- **Weapons ranked** best to weakest and **armour** by protection, with a search that jumps to an
  item. Click one for every stat at every Mk level side by side, its recipe and the augments it
  takes, with their icons and grades and the best one suggested.
- **Dungeons**: each one's hazard, the gear that suits it, its boss's strategy and a guide to the
  fight on video (never a stream or a walkthrough).
- **Skills**: the best ones for fighting, farming, exploring or crafting, the Landsraad
  specialization for it, and every archetype's skill tree with its trainers.
- **English or Portuguese**, with item names as the game shows them, never translated.
- **Updates itself** from this repository's releases: you see the new version and choose when to
  install it (on a Mac, the banner links to the download).

Everything comes from the [Dune: Awakening Community Wiki](https://awakening.wiki) (CC BY-NC-SA 4.0),
and the Companion follows it as the wiki is updated. Not made or endorsed by Funcom.

| | |
|---|---|
| ![Your build on an equipment screen like the game's](screenshots/loadout.jpg) | ![Armour ranked by protection](screenshots/armour.jpg) |
| **Loadout**: your build on an equipment screen like the game's, and what to farm for it. | **Armour**, best first, for each slot. |

![A dungeon: its hazard, the gear that suits it and its boss](screenshots/dungeons.jpg)

## Download

| Computer | File |
|---|---|
| Windows 10/11 | `Dune-Companion-Setup-x.y.z.exe` |
| Mac with Apple chip (M1 or newer) | the `.dmg` with `arm64` in its name |
| Mac with Intel chip | the `.dmg` with `x64` in its name |

**👉 [Download the latest version](https://github.com/Raidex81/dune-companion/releases/latest)** (under
**Assets**, pick the file for your computer). With Dune: Awakening in your Riftgate Library, Riftgate's
Dune: Awakening page downloads it for you.

- **Windows, first install:** Windows may show "Windows protected your PC", because the app isn't
  digitally signed yet. Click **More info › Run anyway**. It only happens once.
- **Mac, first install:** open the `.dmg`, drag the app into Applications, and the first time
  **right-click › Open**.
- **Updates:** on Windows each new version downloads in the background and installs when you close the
  Companion, with nothing to do. On a Mac, a banner links to the new version.
- **Your builds** stay on your computer (`prefs.json` in the app's data folder) and are never sent
  anywhere. There's no account.

## How it works

The page is `src/companion.js` (it was Riftgate's `views/dune.js`).
Everything comes from the Dune: Awakening Community Wiki (awakening.wiki,
CC BY-NC-SA 4.0, credited on the page). `engine/dune.js` reads its public
API (api.awakening.wiki: weapons, garments, tools and power packs, built from
the game's files) once a day, plus its dungeon pages, the Research page (each
schematic's tier, Intel cost and prerequisite) and the pages of every Unique
(where its schematic drops and how often); a recipe page is read when needed
and read again whenever the wiki has a newer edit of it (checked at most every
six hours). `services/dune.js` is pure: it ranks weapons by sustained damage
(a magazine and its reload), reads armour, dungeons (hazard from the pop-up
picture, boss, strategy, rewards), the generated "Crafted By" tables, the
crafting tree down to raw materials, and "found in [[Place]] with a drop
chance of N%" sentences, ignoring the wiki's unfilled templates. It also reads
the Augmentations page (each weapon family's augments with their grades; the
engine marks which go on each item and the strongest, weighing damage and
armour most), the five archetype pages (`{{SkillTable}}`/`{{SkillRow}}`) and
the Specializations page (both of its table layouts), and picks the best
skills for a goal from what each one says it does. Boss videos are scored by
their titles: guides and strategies up, streams, blind first tries and
walkthroughs of the whole dungeon out. The companion has its own language (English
or Portuguese, `dune:lang`), applied with `i18n.localize()` to its page and
to the panels it opens outside it; names are never translated: in Portuguese
an item shows the game's own Portuguese name from `lang/dune-names-pt.js` or
the one the player set (`dune:names-pt`), else the wiki's English name. Builds are
kept in `prefs.json` in the app's data folder (`dune:builds`; on its first start the Companion brings over the builds made in Riftgate). Boss videos come from the
YouTube search through Riftgate's media proxy (no key in the app), one per boss, with "Not this fight" to
pick another. The Companion can't see a player's real inventory or progress: the
game keeps it on Funcom's servers, with no public API.


The app (`main.js`) serves the page on 127.0.0.1 (YouTube's player refuses pages opened from a file),
keeps your choices in `prefs.json`, answers `dune-companion://` links (so Riftgate can open it and
tell whether it's installed) and checks this repository's releases for updates every six hours.

## Releasing

Double-click the files in `scripts`:
- `1-start-companion.cmd` starts the app from the source code, for testing.
- `2-link-to-github.cmd` puts the folder on GitHub (once).
- `3-publish-new-version.cmd` asks for the new version and publishes it. GitHub (Actions › Release)
  runs the tests, starts the app on a virtual screen to make sure the page opens without an error,
  builds both installers, and only then publishes the release.

## Licence

GPL-3.0-or-later, like Riftgate. The wiki's data is CC BY-NC-SA 4.0.
