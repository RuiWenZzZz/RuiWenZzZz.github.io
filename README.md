# Personal website

Every change saved here goes live after a minute or two.

| To change | Do this |
|---|---|
| Bio and research | Edit `index.md`. |
| Papers | Edit `_data/papers.yml`: copy an entry, paste it at the top and change the text. Its picture goes in the `pictures` folder, and it also joins the rotating pictures on the main page. |
| Interactive pages | Each is a file in the `interactive` folder, which holds its title and address. Its text is in the file of the same name in `_includes/interactive`, and both editions use it. Its link on the Papers page comes from the `interactive:` line of that paper in `_data/papers.yml`. On pages that load `assets/math.js`, formulas are TeX between dollar signs, such as `$D_x^2$`. |
| Notes | Add the PDF to the `notes` folder, then copy an entry in `_data/notes.yml`, paste it at the top and change the text. Its picture goes in the `pictures` folder. A PDF without an entry is still listed, by its file name. A second version of a note, such as a plain layout, goes on the `plain:` line of its entry. |
| The Walker–Wang page | It is the folder `walker-wang`, a page of its own with everything it needs, and it does not use the templates. Its entry on the Notes page is in `_data/notes.yml`, where `interactive:` stands in place of `file:`. |
| Software | Edit `_data/software.yml`: copy an entry, paste it at the top and change the text. Its picture goes in the `pictures` folder. The section is at the end of the main page. |
| Email | In `_config.yml`, put the address between the quotes after `email:`. |
| CV | Upload it here as `cv.pdf`. A link appears at the top of the main page. |
| Photo | Upload it here as `photo.jpg`. It appears next to the bio. |
| Colours and type | Edit `assets/style.css`. |

To edit a file, open it and click the pencil icon, then commit.

## The villain edition

The fortress at `/villain/` is a second edition of this site. The small fortress on the main page leads to it, and "Speak plainly" leads back.

- Papers, notes and interactive pages come from the same files as the main site, so a change there reaches both.
- The `decree:` line of a paper or note is the gold sentence above its title, and `decree_summary:` replaces its summary. Both are shown only there, and both are optional.
- A new picture turns black, green and gold by itself. A finer copy can go in `villain/pictures`, under the same name; `tools/diagrams.py` holds the colours of the present ones.
- Its own text is in `villain/index.md`, and its colours are in `villain/style.css`.
- The opening, the throne hall and the storm are drawn by `villain/scene.js`. The pictures they use are in `villain/scene`, rendered from a 3D model: `tools/fortress.py` and `tools/hall.py` (Blender).
- To take the link off the main page, delete the line with `teaser.html` in `_layouts/default.html`.

The site as it was before this edition is in the branch `classic-site`.

This repository is public, including old versions of files.
