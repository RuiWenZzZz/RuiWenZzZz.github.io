# Personal website

Every change saved here goes live after a minute or two.

| To change | Do this |
|---|---|
| Bio and research | Edit `index.md`. |
| Papers | Edit `_data/papers.yml`: copy an entry, paste it at the top and change the text. Its picture goes in the `pictures` folder, and it also joins the rotating pictures on the main page. |
| Interactive pages | Each is a file in the `interactive` folder. Its link on the Papers page comes from the `interactive:` line of that paper in `_data/papers.yml`. On pages that load `assets/math.js`, formulas are TeX between dollar signs, such as `$D_x^2$`. |
| Notes | Add the PDF to the `notes` folder, then copy an entry in `_data/notes.yml`, paste it at the top and change the text. Its picture goes in the `pictures` folder. A PDF without an entry is still listed, by its file name. |
| Topic suggestions | The form at the bottom of the Notes page emails suggestions to you through FormSubmit. The first one sends you a confirmation email: click its link, or nothing is delivered. The areas readers choose from, and the words a suggestion must contain to count as in your field, are in `_data/suggest.yml`. |
| Email | In `_config.yml`, put the address between the quotes after `email:`. Topic suggestions go to this address too. |
| CV | Upload it here as `cv.pdf`. A link appears at the top of the main page. |
| Photo | Upload it here as `photo.jpg`. It appears next to the bio. |
| Colours and type | Edit `assets/style.css`. |

To edit a file, open it and click the pencil icon, then commit.

This repository is public, including old versions of files.
