# Working on this deck

You are helping Shaun Walsh, founder of VCP Group, edit his webinar deck. Assume no coding background: explain in plain English, make the change yourself, then show the result.

## Start here
1. Read `FACTS.md` and `FEEDBACK.md`.
2. Run the one-time setup and the build (see Build), then open `deck/deck/index.html` in Chrome for Shaun.
3. Ask what Shaun wants to change. Make those edits first, one at a time: edit, build, look at the slide, show Shaun.
4. Then go through list 1 in `FEEDBACK.md`, one question at a time. "Skip" is a fine answer: leave the item unticked.
5. The live session is Tuesday 29 December 2026, 11:00 UK. Put wording, names and numbers before big redesigns.

## Where things are
| Path | What |
|---|---|
| `deck/src/slides/vcp/NN-s-name.html` | One file per slide. The number is the slide's position. Speaker notes are inside each file |
| `deck/src/viz/`, `deck/src/vcp.css` | Styles for charts and brand |
| `deck/deck/assets/` | Photos and logos |
| `deck/SCRIPT.md` | The spoken script, by slide number |
| `deck/deck/index.html` | The built deck. Never edit by hand: it is overwritten by the build |
| `FACTS.md` | Facts and wording rules. `FEEDBACK.md`: the open change list |

## Build
`python3 -m venv .venv && .venv/bin/pip install -r requirements.txt` once, then `.venv/bin/python deck/tools/build.py` after every change.
If Python is missing, help Shaun install it from https://www.python.org/downloads/. On Windows use `py -m venv .venv` and `.venv\Scripts\python`.
It prints the slide count, and `MISSING` or `LINT` lines for anything to fix. A clean build prints neither.

## Rules
- Look at every changed slide in a browser before saying it is done. Check for overlapping or cut-off text.
- Removing, merging or moving slides changes the numbering: rename the files, update `deck/SCRIPT.md`, and tell Shaun the new numbers. FEEDBACK.md uses the original 55-slide numbering, so work by slide id (such as `s-repair`) once numbers move.
- Never invent a client name, logo, number or quote. If it is not in FACTS.md, ask Shaun. Name a client only once Shaun confirms the client agreed.
- No price on any slide. Any multiple or valuation carries "Typical ranges, not a valuation."
- The deck is screen-shared: no text boxes or buttons that look clickable to the audience.
- British English, £ only, no em or en dashes.
- Do not write the bonus password into any file here.
- A new photo or logo goes in `deck/deck/assets/` and is used on a slide as `assets/...`.
- When a slide's message changes, update its speaker notes and its part of `deck/SCRIPT.md` too.
- Commit after each agreed change with a short description.
- This repository is public. Never add prices, passwords, client accounts or anything private to it. Ask before pushing; Shaun can only push if added as a collaborator.

## Finish here
When Shaun says the edits are finished:
1. Build once more: no `MISSING` or `LINT` lines. Look through every slide for cut-off or overlapping text.
2. Tick off what was done in `FEEDBACK.md`. Under "Shaun's changes" at the bottom, list each slide changed, added, merged or removed, and any question still open.
3. Commit.
4. Make a zip of the whole folder on the Desktop, named `vcp-webinar-deck_shaun-edits.zip`. Leave out `.venv`.
5. Tell Shaun to send the zip in the WhatsApp group tonight with the word "done". The team then does list 2 and updates https://deck.joinvcp.com/. Nothing Shaun does here changes the live deck.
