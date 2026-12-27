#!/usr/bin/env python3
"""
Der gemeinsame Kopf und Fuß aller Ablago-Seiten: Webseite, Hilfe, Videos und Katalog.

Links, Texte und Reihenfolge stehen nur hier, die Gestaltung nur in rahmen.css. Das Werkzeug schreibt sie

- in die Seiten dieses Repositories, zwischen `<!-- kopf:anfang -->` … `<!-- kopf:ende -->` und
  `<!-- fuss:anfang -->` … `<!-- fuss:ende -->`,
- mit --nach in einen Ordner eines anderen Repositories: kopf.de.html, kopf.en.html, fuss.de.html, fuss.en.html und
  rahmen.css. Die Seite dort setzt nur noch drei Platzhalter ein: {{DE}} und {{EN}} (Ziel des Sprachschalters) und
  {{ZUSATZ}} (Zeile unter dem Fuß, z. B. die Lizenz der Videos; leer heißt: ohne Zeile).

Aufruf:
  python3 werkzeuge/rahmen.py                                                        Seiten hier schreiben
  python3 werkzeuge/rahmen.py --bereich hilfe   --nach ../dms-grundlagen/site/rahmen
  python3 werkzeuge/rahmen.py --bereich katalog --nach ../dms-registry/werkzeuge/rahmen
  python3 werkzeuge/rahmen.py --bereich videos  --nach ../dms/docs/handbuch/videos/seite/rahmen
  … --pruefen                                                                         nur vergleichen, 1 bei Abweichung
"""
import argparse
import re
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
WEB = 'https://ablago.app/'
ZEICHEN = ('<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="21"/>'
           '<path d="M12 60H28c4 8 11 12 20 12s16-4 20-12H84v16a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6Z" fill="#FFFFFF"/>'
           '<g transform="rotate(-12 48 32)"><rect x="33" y="12" width="30" height="40" rx="4" fill="#E8A33D"/></g></svg>')

# Bereich → Beschriftung und Adresse je Sprache. Diese Reihenfolge gilt auf jeder Seite.
LINKS = [
    ('webseite', {'de': ('Webseite', WEB), 'en': ('Website', WEB + 'en/')}),
    ('installieren', {'de': ('Installieren', 'https://help.ablago.app/installieren/aktuell/'),
                      'en': ('Install', 'https://help.ablago.app/installieren/aktuell/en/')}),
    ('hilfe', {'de': ('Hilfe', 'https://help.ablago.app/'), 'en': ('Help', 'https://help.ablago.app/en/')}),
    ('videos', {'de': ('Videos', 'https://cdn.ablago.app/'), 'en': ('Videos', 'https://cdn.ablago.app/en/')}),
    ('katalog', {'de': ('Katalog', 'https://catalog.ablago.app/'), 'en': ('Catalog', 'https://catalog.ablago.app/en/')}),
    ('github', {'de': ('GitHub', 'https://github.com/motom001/dms'), 'en': ('GitHub', 'https://github.com/motom001/dms')}),
]
ADRESSE = {bereich: {sprache: adresse for sprache, (_, adresse) in je.items()} for bereich, je in LINKS}

# Unterpunkte je Bereich: Datei ab der Wurzel und Beschriftung. Sie stehen im Kopf unter ihrem Eintrag.
UNTER = {
    'webseite': {'de': [('index.html', 'Allgemein'), ('privat.html', 'Privat'), ('beruflich.html', 'Beruflich')],
                 'en': [('en/index.html', 'General'), ('en/personal.html', 'Personal'), ('en/business.html', 'Business')]},
}

# Seiten der Webseite, die der Fuß nennt: Pfad ab der Wurzel.
RECHT = {
    'de': [('impressum.html', 'Impressum'), ('datenschutz.html', 'Datenschutz'), ('code-signatur.html', 'Code-Signatur')],
    'en': [('en/legal-notice.html', 'Legal notice'), ('en/privacy.html', 'Privacy'), ('en/code-signing.html', 'Code signing policy')],
}
T = {
    'de': dict(nav='Ablago-Seiten', sprache='Sprache', satz='Dokumentenablage für zu Hause und kleine Betriebe.',
               hilfe='Hilfe und Handbuch', katalog='Paketkatalog', code='Quellcode', spenden='Spenden', kontakt='Kontakt',
               mail='kontakt@ablago.app', luecke='Sicherheitslücke melden:', recht='Rechtliches', unter='Bereiche der Webseite'),
    'en': dict(nav='Ablago sites', sprache='Language', satz='Document filing for home and small businesses.',
               hilfe='Help and manual', katalog='Package catalog', code='Source code', spenden='Donate', kontakt='Contact',
               mail='contact@ablago.app', luecke='Report a vulnerability:', recht='Legal', unter='Areas of the website'),
}

# Zeile unter dem Fuß der drei Bereiche (UNTER). Verzeichnisse, die Ablago führen: ein Eintrag je Verzeichnis, das Bild liegt
# hier im Repository, damit nichts von anderen Anbietern geladen wird.
ZUSATZ = {
    'de': '''<p>Diese Seite setzt keine Cookies, zählt nicht mit und lädt nichts von anderen Anbietern. Sie liegt bei GitHub Pages; was GitHub dabei verarbeitet, steht unter <a href="datenschutz.html">Datenschutz</a>. <a href="https://github.com/motom001/dms-website">Quellcode der Seite</a>.</p>
      <div class="verzeichnisse"><span>Zu finden bei</span> <a href="https://www.opensourcealternatives.to/item/ablago"><img src="bilder/verzeichnisse/opensourcealternatives.svg" alt="As seen on Open Source Alternatives" width="297" height="22" loading="lazy"></a></div>''',
    'en': '''<p>This site sets no cookies, counts nothing and loads nothing from third parties. It is hosted on GitHub Pages; what GitHub processes is explained in the <a href="privacy.html">privacy notice</a>. <a href="https://github.com/motom001/dms-website">Source code of this site</a>.</p>
      <div class="verzeichnisse"><span>Listed on</span> <a href="https://www.opensourcealternatives.to/item/ablago"><img src="../bilder/verzeichnisse/opensourcealternatives.svg" alt="As seen on Open Source Alternatives" width="297" height="22" loading="lazy"></a></div>''',
}

# Seiten dieses Repositories: Datei → (Sprache, dieselbe Seite in der anderen Sprache).
SEITEN = {
    'index.html': ('de', 'en/index.html'),
    'privat.html': ('de', 'en/personal.html'),
    'beruflich.html': ('de', 'en/business.html'),
    'impressum.html': ('de', 'en/legal-notice.html'),
    'datenschutz.html': ('de', 'en/privacy.html'),
    'code-signatur.html': ('de', 'en/code-signing.html'),
    'laender.html': ('de', 'en/countries.html'),
}
SEITEN |= {en: ('en', de) for de, (_, en) in SEITEN.items()}


def marke(bereich: str, sprache: str, heim: str) -> str:
    name = '' if bereich == 'webseite' else f' <small>{dict(LINKS)[bereich][sprache][0]}</small>'
    return f'<a class="ar-marke" href="{heim}">{ZEICHEN}<span>Ablago{name}</span></a>'


def unterpunkte(bereich: str, sprache: str, wurzel: str, seite: str) -> str:
    links = ''.join(f'<li><a href="{ohne_index(verweis(wurzel, pfad))}"{" aria-current=" + chr(34) + "page" + chr(34) if pfad == seite else ""}>{name}</a></li>'
                    for pfad, name in UNTER[bereich][sprache])
    return f'<ul class="ar-unter" aria-label="{T[sprache]["unter"]}">{links}</ul>'


def kopf(bereich: str, sprache: str, heim: str, de: str = '{{DE}}', en: str = '{{EN}}', attribute: str = '',
         wurzel: str = WEB, seite: str = '') -> str:
    fest = '' if bereich == 'hilfe' else ' ar-fest'
    mit = bereich in UNTER
    links = '\n'.join(
        f'      <li{" class=" + chr(34) + "ar-ober" + chr(34) if mit and b == bereich else ""}><a href="{heim if b == bereich else je[sprache][1]}"{" aria-current=" + chr(34) + "true" + chr(34) if b == bereich else ""}>'
        f'{je[sprache][0]}</a>{unterpunkte(b, sprache, wurzel, seite) if mit and b == bereich else ""}</li>' for b, je in LINKS)
    if sprache == 'de':
        schalter = f'<span aria-current="true">DE</span><a href="{en}" hreflang="en" lang="en" title="English">EN</a>'
    else:
        schalter = f'<a href="{de}" hreflang="de" lang="de" title="Deutsch">DE</a><span aria-current="true">EN</span>'
    return f'''<header class="ar-kopf{" ar-mit-unter" if mit else ""}{fest}" lang="{sprache}"{attribute}>
  <nav class="ar-innen" aria-label="{T[sprache]['nav']}">
    {marke(bereich, sprache, heim)}
    <ul class="ar-links">
{links}
    </ul>
    <div class="ar-sprache" role="group" aria-label="{T[sprache]['sprache']}">{schalter}</div>
  </nav>
</header>'''


def fuss(bereich: str, sprache: str, heim: str, zusatz: str = '{{ZUSATZ}}', wurzel: str = WEB, seite: str = '',
         attribute: str = '') -> str:
    t = T[sprache]
    recht = ''.join(f'<li><a href="{verweis(wurzel, pfad)}"{" aria-current=" + chr(34) + "page" + chr(34) if pfad == seite else ""}>{name}</a></li>'
                    for pfad, name in RECHT[sprache])
    zeile = f'\n    <div class="ar-zusatz">\n      {zusatz}\n    </div>' if zusatz else ''
    return f'''<footer class="ar-fuss" lang="{sprache}"{attribute}>
  <div class="ar-innen">
    <div class="ar-spalten">
      <div>{marke(bereich, sprache, heim)}<p>{t['satz']}</p></div>
      <div><h2>Ablago</h2><ul><li><a href="{ADRESSE['hilfe'][sprache]}">{t['hilfe']}</a></li><li><a href="{ADRESSE['videos'][sprache]}">Videos</a></li><li><a href="{ADRESSE['katalog'][sprache]}">{t['katalog']}</a></li><li><a href="{ADRESSE['github'][sprache]}">{t['code']}</a></li><li><a href="https://github.com/sponsors/motom001">{t['spenden']}</a></li></ul></div>
      <div><h2>{t['kontakt']}</h2><ul><li class="ar-adresse"><a href="mailto:{t['mail']}">{t['mail']}</a></li><li>{t['luecke']}</li><li class="ar-adresse"><a href="mailto:security@ablago.app">security@ablago.app</a></li></ul></div>
      <div><h2>{t['recht']}</h2><ul>{recht}<li>Code: Apache-2.0</li></ul></div>
    </div>{zeile}
  </div>
</footer>'''


def verweis(wurzel: str, pfad: str) -> str:
    """Pfad ab der Wurzel; auf den Seiten unter en/ (wurzel '../') bleibt es innerhalb von en/ beim Dateinamen."""
    return pfad[3:] if wurzel == '../' and pfad.startswith('en/') else wurzel + pfad


def ohne_index(pfad: str) -> str:
    return re.sub(r'index\.html$', '', pfad) or './'


def einsetzen(text: str, teil: str, neu: str, datei: str) -> str:
    muster = re.compile(rf'(<!-- {teil}:anfang[^>]*-->\n).*?(\n?<!-- {teil}:ende -->)', re.S)
    if not muster.search(text):
        sys.exit(f'{datei}: Marken <!-- {teil}:anfang --> … <!-- {teil}:ende --> fehlen.')
    return muster.sub(lambda m: m[1] + neu + '\n' + m[2].lstrip('\n'), text, count=1)


def eigene_seiten() -> dict[Path, str]:
    """Alle Seiten dieses Repositories mit dem aktuellen Rahmen."""
    ergebnis = {}
    for datei, (sprache, andere) in SEITEN.items():
        wurzel = '../' if sprache == 'en' else ''
        bereich = datei in [pfad for pfad, _ in UNTER['webseite'][sprache]]
        ziel = ohne_index(verweis(wurzel, andere))
        text = (WURZEL / datei).read_text(encoding='utf-8')
        heim = '#oben' if datei.endswith('index.html') else './'
        text = einsetzen(text, 'kopf', kopf('webseite', sprache, heim, ziel, ziel, wurzel=wurzel, seite=datei), datei)
        text = einsetzen(text, 'fuss', fuss('webseite', sprache, heim, ZUSATZ[sprache] if bereich else '', wurzel, datei), datei)
        ergebnis[WURZEL / datei] = text
    # Die Fehlerseite gilt für jede Adresse: absolute Pfade, beide Sprachen; ihr Skript zeigt die passende.
    text = (WURZEL / '404.html').read_text(encoding='utf-8')
    je = [(sprache, heim, f' data-sprache="{sprache}"' + (' hidden' if sprache == 'en' else ''))
          for sprache, heim in (('de', '/'), ('en', '/en/'))]
    text = einsetzen(text, 'kopf', '\n'.join(kopf('webseite', s, h, '/', '/en/', a, '/') for s, h, a in je), '404.html')
    text = einsetzen(text, 'fuss', '\n'.join(fuss('webseite', s, h, '', '/', attribute=a) for s, h, a in je), '404.html')
    ergebnis[WURZEL / '404.html'] = text
    return ergebnis


def vorlagen(bereich: str, ziel: Path) -> dict[Path, str]:
    """Die Teile für ein anderes Repository."""
    hinweis = 'Erzeugt aus motom001/dms-website (werkzeuge/rahmen.py), bitte dort ändern.'
    ergebnis = {ziel / 'rahmen.css': (WURZEL / 'rahmen.css').read_text(encoding='utf-8')}
    for sprache in ('de', 'en'):
        heim = ADRESSE[bereich][sprache]
        ergebnis[ziel / f'kopf.{sprache}.html'] = f'<!-- {hinweis} -->\n{kopf(bereich, sprache, heim)}\n'
        ergebnis[ziel / f'fuss.{sprache}.html'] = f'<!-- {hinweis} -->\n{fuss(bereich, sprache, heim)}\n'
    return ergebnis


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[1])
    ap.add_argument('--bereich', choices=['hilfe', 'videos', 'katalog'])
    ap.add_argument('--nach', type=Path, help='Ordner im anderen Repository')
    ap.add_argument('--pruefen', action='store_true', help='nichts schreiben, 1 bei Abweichung')
    a = ap.parse_args()
    if bool(a.bereich) != bool(a.nach):
        ap.error('--bereich und --nach gehören zusammen.')
    soll = vorlagen(a.bereich, a.nach) if a.nach else eigene_seiten()
    anders = [p for p, text in soll.items() if not p.exists() or p.read_text(encoding='utf-8') != text]
    if not anders:
        print('Rahmen ist aktuell.')
        return
    if a.pruefen:
        sys.exit('Rahmen weicht ab: ' + ', '.join(map(str, anders)))
    for p in anders:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(soll[p], encoding='utf-8')
    print('Geschrieben: ' + ', '.join(map(str, anders)))


if __name__ == '__main__':
    main()
