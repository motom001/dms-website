#!/usr/bin/env python3
"""
Schreibt den Länder-Reisepass in laender.html und en/countries.html.

Welches Land welchen Stempel hat, steht nur im Paketkatalog (`laender.json` in motom001/dms-registry). Das Werkzeug setzt
daraus je Land eine Passseite zusammen, zwischen `<!-- laender:anfang -->` und `<!-- laender:ende -->`.

Aufruf:
  python3 werkzeuge/laender.py [--quelle <datei oder URL>]
  … --pruefen                    nur vergleichen, 1 bei Abweichung

Nach einer Änderung an laender.json einmal laufen lassen und das Ergebnis als Pull Request einreichen.
"""
import argparse
import datetime
import json
import re
import sys
from html import escape
from pathlib import Path

from aktualisieren import WURZEL, laden

QUELLE = 'https://raw.githubusercontent.com/motom001/dms-registry/main/laender.json'
STEMPEL = {
    'sprechen': {'de': 'Sprechen', 'en': 'Speaking'},
    'lesen': {'de': 'Lesen', 'en': 'Reading'},
    'verstehen': {'de': 'Verstehen', 'en': 'Understanding'},
    'rechnen': {'de': 'Rechnen', 'en': 'Calculating'},
    'zu_hause': {'de': 'Zu Hause', 'en': 'At home'},
}
STAND = {
    'da': {'de': 'gestempelt', 'en': 'stamped'},
    'angefangen': {'de': 'angefangen', 'en': 'started'},
    'fehlt': {'de': 'fehlt noch', 'en': 'still missing'},
}
T = {
    'de': dict(stempel='{n} von 5 Stempeln', pass_='Reisepass', stand='Stand: {tag}'),
    'en': dict(stempel='{n} of 5 stamps', pass_='Passport', stand='As of {tag}'),
}
MONATE = {
    'de': 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(),
    'en': 'January February March April May June July August September October November December'.split(),
}
UMLAUTE = str.maketrans({'Ä': 'AE', 'Ö': 'OE', 'Ü': 'UE', 'ß': 'SS', ' ': '<'})
MARKE = re.compile(r'(<!-- laender:anfang[^>]*-->\n).*?(<!-- laender:ende -->)', re.S)


def tag(iso: str, sprache: str) -> str:
    d = datetime.date.fromisoformat(iso)
    monat = MONATE[sprache][d.month - 1]
    return f'{d.day}. {monat} {d.year}' if sprache == 'de' else f'{d.day} {monat} {d.year}'


def zeile(name: str, land: str) -> str:
    """Die Schriftzeile am Fuß einer Passseite, wie in einem echten Reisepass."""
    return f'P<{land}<<{name.upper().translate(UMLAUTE)}<<ABLAGO'.ljust(34, '<')


def passseite(x: dict, sprache: str) -> str:
    name = x['name'][sprache]
    da = sum(s['stand'] == 'da' for s in x['stempel'].values())
    felder = '\n'.join(
        f'''    <li class="stempel {s['stand']}">
      <span class="abdruck" aria-hidden="true"><b>{STEMPEL[k][sprache]}</b><small>{x['land'] if s['stand'] == 'da' else '?' if s['stand'] == 'fehlt' else '…'}</small></span>
      <div><h3>{STEMPEL[k][sprache]} <span class="zustand">{STAND[s['stand']][sprache]}</span></h3>
      <p>{escape(s['text'][sprache])}</p></div>
    </li>''' for k in STEMPEL for s in [x['stempel'][k]])
    return f'''<section class="pass" id="{x['land'].lower()}" aria-labelledby="{x['land'].lower()}-name">
  <header><div><p class="leise">{T[sprache]['pass_']}</p><h2 id="{x['land'].lower()}-name">{escape(name)}</h2></div><p class="zahl">{T[sprache]['stempel'].format(n=da)}</p></header>
  <ul>
{felder}
  </ul>
  <p class="mrz" aria-hidden="true">{escape(zeile(name, x['land']))}</p>
</section>'''


def seite(daten: dict, sprache: str) -> str:
    teile = [passseite(x, sprache) for x in daten['laender']]
    return '\n'.join([*teile, f'<p class="leise stand">{T[sprache]["stand"].format(tag=tag(daten["stand"], sprache))}</p>']) + '\n'


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.strip().split('\n')[0])
    ap.add_argument('--quelle', default=QUELLE)
    ap.add_argument('--pruefen', action='store_true', help='nichts schreiben, 1 bei Abweichung')
    a = ap.parse_args()
    daten = json.loads(laden(a.quelle))
    anders = []
    for datei, sprache in (('laender.html', 'de'), ('en/countries.html', 'en')):
        pfad = WURZEL / datei
        alt = pfad.read_text(encoding='utf-8')
        if not MARKE.search(alt):
            sys.exit(f'{datei}: Marken <!-- laender:anfang --> … <!-- laender:ende --> fehlen.')
        neu = MARKE.sub(lambda m: m[1] + seite(daten, sprache) + m[2], alt, count=1)
        if neu != alt:
            anders.append(datei)
            if not a.pruefen:
                pfad.write_text(neu, encoding='utf-8')
    if anders and a.pruefen:
        sys.exit('Länderpass weicht ab: ' + ', '.join(anders))
    print('Geschrieben: ' + ', '.join(anders) if anders else 'Alles aktuell.')


if __name__ == '__main__':
    main()
