# gabrieledian.github.io

Personal website of Gabriele Dian, published with GitHub Pages at
<https://gabrieledian.github.io>. Built on the
[Beautiful Jekyll](https://beautifuljekyll.com) theme (MIT licence — see `LICENSE`).

Every push to `master` is rebuilt and deployed by GitHub Pages automatically.

## Where things live

| What | Where |
|---|---|
| Home page | `index.md` |
| About page | `about.md` |
| CV page (text + embedded PDF) | `cv.md` |
| Talks & posters page | `talks.md` + `_data/talks.yml` |
| Publications page | `publications.md` + `_data/publications.yml` |
| CV PDF | `assets/cv/Gabriele_Dian_CV.pdf` |
| Slides and posters | `assets/talks/` |
| Their thumbnails | `assets/img/talks/` |
| Portrait (home page) | `assets/img/gabriele-dian-portrait.jpg` |
| Navbar avatar (square) | `assets/img/gabriele-dian-avatar.jpg` |
| Colours, navbar, social links | `_config.yml` |
| Custom styling | `assets/css/custom.css` |

## Everyday edits

**Update the CV.** Rebuild `cv.pdf` in the CV repo, then:

```bash
./scripts/update-cv.sh            # copies from ../CV/eng/cv.pdf by default
./scripts/update-cv.sh /path/to/cv.pdf
```

Keep the text summary in `cv.md` roughly in sync with the PDF.

**Add a talk or poster.** Put the PDF in `assets/talks/`, make a thumbnail of the first page, and add an
entry to `_data/talks.yml` (the file lists the optional fields and the exact commands at the top):

```bash
pdftoppm -jpeg -r 80 -scale-to-x 640 -scale-to-y -1 -f 1 -l 1 \
  assets/talks/MY-TALK.pdf assets/img/talks/MY-TALK
mv assets/img/talks/MY-TALK-?1.jpg assets/img/talks/MY-TALK.jpg   # -1 or -01
```

**Add a publication.** Add an entry to `_data/publications.yml` under `papers`, `thesis` or `other`.
Fields: `title`, `authors`, `journal`, `year`, `arxiv`, `doi`, `url`, `note` — anything omitted is simply not shown.

**Change the look.** The palette is the block of colour settings in `_config.yml`; everything else is in
`assets/css/custom.css`. There are two photos: `gabriele-dian-portrait.jpg` on the home page (any aspect
ratio, shown in a circle) and `gabriele-dian-avatar.jpg` for the navbar (square, cropped to the face).

**Maths in a page.** Add `mathjax: true` to a page's front matter and `$...$` / `$$...$$` will be typeset.

## Previewing before you publish

Nothing is visible on the web until it is pushed to `master`. To look at the site
first, serve it from this working copy — uncommitted changes included:

```bash
./scripts/preview.sh      # then open http://localhost:4000
```

One-time setup on Debian/Ubuntu/WSL:

```bash
sudo apt install ruby-full ruby-dev build-essential
gem install --user-install bundler
bundle install
```

On WSL, `http://localhost:4000` works from the Windows browser too.

Note that this repository is public, so *any* branch you push is readable by
anyone — a branch keeps work off the website, not off the internet. To keep
drafts private, either leave them uncommitted or keep them in a separate private
repository and push here when ready.

## Still to do

- Replace the two photos in `assets/img/` with a more casual one.
- Fill in the "life outside work" paragraph in `about.md` (marked with a `TODO` comment).
- Add the venue and date of the "What is N=4 SYM?" talk, and confirm the ones for the
  two-loop amplituhedron talk, in `_data/talks.yml`.
