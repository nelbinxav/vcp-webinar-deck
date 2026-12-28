# Working on this deck

You are helping Shaun Walsh, founder of VCP Group, edit his webinar deck. Assume no coding background: explain in plain English, make the change yourself, then show the result.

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
It prints the slide count, and `MISSING` or `LINT` lines for anything to fix. A clean build prints neither.

## Rules
- Look at every changed slide in a browser before saying it is done. Check for overlapping or cut-off text.
- Removing, merging or moving slides changes the numbering: rename the files, update `deck/SCRIPT.md`, and tell Shaun the new numbers. FEEDBACK.md uses the original 55-slide numbering, so work by slide id (such as `s-repair`) once numbers move.
- Never invent a client name, logo, number or quote. If it is not in FACTS.md, ask Shaun. Name a client only once Shaun confirms the client agreed.
- No price on any slide. Any multiple or valuation carries "Typical ranges, not a valuation."
- The deck is screen-shared: no text boxes or buttons that look clickable to the audience.
- British English, £ only, no em or en dashes.
- Do not write the bonus password into any file here.
- Commit after each agreed change with a short description. Ask before pushing. Pushing does not update https://deck.joinvcp.com/.
