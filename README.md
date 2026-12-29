# Personal website

Every change saved here goes live after a minute or two.

| To change | Do this |
|---|---|
| Bio and research | Edit `index.md`. |
| Papers | Edit `_data/papers.yml`: copy an entry, paste it at the top and change the text. Its picture goes in the `pictures` folder, and it also joins the rotating pictures on the main page. |
| Interactive pages | Each is a file in the `interactive` folder, which holds its title and address. Its text is in the file of the same name in `_includes/interactive`. Its link on the Papers page comes from the `interactive:` line of that paper in `_data/papers.yml`. On pages that load `assets/math.js`, formulas are TeX between dollar signs, such as `$D_x^2$`. |
| Notes | Add the PDF to the `notes` folder, then copy an entry in `_data/notes.yml`, paste it at the top and change the text. Its picture goes in the `pictures` folder. A PDF without an entry is still listed, by its file name. A second version of a note, such as a plain layout, goes on the `plain:` line of its entry. |
| The Walker–Wang page | It is the folder `walker-wang`, a page of its own with everything it needs, and it does not use the templates. Its entry on the Notes page is in `_data/notes.yml`, where `interactive:` stands in place of `file:`. |
| Software | Edit `_data/software.yml`: copy an entry, paste it at the top and change the text. Its picture goes in the `pictures` folder. The section is at the end of the main page. |
| Email | In `_config.yml`, put the address between the quotes after `email:`. |
| CV | Upload it here as `cv.pdf`. A link appears at the top of the main page. |
| Photo | Upload it here as `photo.jpg`. It appears next to the bio. |
| Colours and type | Edit `assets/style.css`. |

To edit a file, open it and click the pencil icon, then commit.

This repository is public, including old versions of files.
