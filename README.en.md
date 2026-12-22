# Ablago – website

*[Deutsch](README.md)*

Source of the website of **Ablago**, the document archive for homes and small businesses. It is published with GitHub Pages.

- Ablago itself: [motom001/dms](https://github.com/motom001/dms)
- Package catalog: [motom001/dms-registry](https://github.com/motom001/dms-registry)

## Principles

- **Plain static HTML**, no build step and no dependencies.
- **No cookies, no tracking, no analytics.** The page loads nothing from third parties: the screenshots come from the manual (help.ablago.app, also on GitHub Pages), the short loops from our own web space (cdn.ablago.app, cut from the videos in motom001/dms), all other images live in this repository, the fonts in `schriften/` (SIL Open Font License 1.1).
- **GitHub Pages**, as the host, processes technically necessary data such as the IP address. The page says so openly.
- **Accessible** and **light/dark** following the device setting.

## Logo and colours

The folder [`marke/`](marke/README.en.md) holds all logo files, colours and usage rules. All other Ablago repositories take them from there.

## Header and footer for all sites

Website, help, videos and catalog show the same header and footer. Links, texts and their order live only in `werkzeuge/rahmen.py`, the styling only in `rahmen.css`. `python3 werkzeuge/rahmen.py` writes them into the pages here; with `--bereich <hilfe|katalog|videos> --nach <folder>` it writes the parts for the other repositories (paths in the script). `--pruefen` only compares. The parts in the other repositories are generated, please do not edit them there.

## Status

Live at **https://ablago.app** (German) and **https://ablago.app/en/** (English), with legal notice, privacy policy, code signing policy (for signing the Windows programs through SignPath Foundation) and `/.well-known/security.txt`, each in German and English. The package names per life situation come from the catalog (`werkzeuge/aktualisieren.py`), the screenshots from the manual. Planned: pages per audience.

## License

The code is licensed under the [Apache License 2.0](LICENSE). The Ablago name and logo are not covered, see [NOTICE](NOTICE). Anyone opening their first pull request agrees once to our [Contributor License Agreement (CLA)](https://github.com/motom001/dms-grundlagen/blob/main/mitmachen/cla.md); a bot asks for it in the pull request.
