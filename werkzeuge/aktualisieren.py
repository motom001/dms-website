#!/usr/bin/env python3
"""
Hält die Startseite auf dem Stand von Ablago – ohne Baustufe für die Seite selbst.

**Lebenslagen** („Was trifft auf dich zu?“): Die Seite spricht in Lebenslagen („Ich habe ein Auto“), nicht in
Paketen. Was Ablago in jeder Lage tut, steht als Text in index.html und en/index.html (die Mappen mit `data-lage`). Darunter
nennt ein Nebensatz die Pakete, die der Einrichtungsassistent dafür holt. Welche das sind, steht unten in LAGEN;
die Namen kommen aus dem Paketkatalog (`katalog.json`), auf Englisch aus EN, bis der Katalog selbst Englisch kann.
Das Ergebnis steht zwischen `/* pakete:anfang */` und `/* pakete:ende */` in index.html und en/index.html.

Aufruf:
  python3 werkzeuge/aktualisieren.py [--katalog <datei oder URL>]

Ohne --katalog nimmt das Werkzeug den veröffentlichten Katalog. Nach einem neuen oder umbenannten Paket einmal
laufen lassen und das Ergebnis als Pull Request einreichen. Fehlt ein Paket im Katalog, bricht es ab.

Die Bildschirmfotos der Startseite kommen direkt aus dem Handbuch (help.ablago.app, ebenfalls GitHub Pages)
und sind damit immer so aktuell wie das Handbuch.
"""
import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
KATALOG = 'https://catalog.ablago.app/katalog.json'

# Lebenslage → Paket-Ids, die der Einrichtungsassistent dafür holt. Die Lagen müssen zu `data-lage` in den Seiten passen.
LAGEN = {
    'miete': ['haushalt', 'vertraege', 'rechnung_bestellung'],
    'auto': ['fahrzeuge', 'fahrzeuge.kba', 'barcodes'],
    'arbeit': ['haushalt', 'finanzen', 'gesundheit'],
    'kinder': ['aemter', 'gesundheit'],
    'haus': ['haus', 'vertraege', 'rechnung_bestellung'],
    'vermieten': ['vermietung', 'vertraege', 'rechnung_bestellung'],
    'selbstaendig': ['rechnung_bestellung', 'kontierung', 'pdfa'],
    'betrieb': ['rechnung_bestellung', 'kontierung', 'compliance'],
    'papier': ['texterkennung', 'trennblatt', 'leerseiten'],
}

# Englische Paketnamen, solange der Katalog nur Deutsch hat.
EN = {
    'haushalt': 'Household',
    'vertraege': 'Contracts',
    'rechnung_bestellung': 'Invoices and orders',
    'texterkennung': 'Text recognition',
    'fahrzeuge': 'Vehicles',
    'fahrzeuge.kba': 'Vehicles – KBA lookup',
    'barcodes': 'Barcodes',
    'haus': 'House',
    'pdfa': 'PDF/A',
    'vermietung': 'Letting',
    'office_email': 'Office and email',
    'kontierung': 'Account assignment',
    'sicherung_webdav': 'Backup target WebDAV',
    'trennblatt': 'Separator sheet',
    'leerseiten': 'Blank pages',
    'finanzen': 'Finances',
    'gesundheit': 'Health',
    'aemter': 'Authorities and papers',
    'compliance': 'Compliance',
    'bildformate': 'Image formats',
}


MARKE = re.compile(r'(/\* pakete:anfang \*/).*?(/\* pakete:ende \*/)', re.S)


def laden(quelle: str) -> bytes:
    if re.match(r'https?://', quelle):
        with urllib.request.urlopen(quelle, timeout=60) as antwort:
            return antwort.read()
    return Path(quelle).read_bytes()


def js(text: str) -> str:
    return json.dumps(text, ensure_ascii=False)


def block(pakete: dict, sprache: str) -> str:
    zeilen = []
    for lage, liste in LAGEN.items():
        namen = []
        for pid in liste:
            if pid not in pakete:
                sys.exit(f'Paket {pid} (Lage {lage}) fehlt im Katalog – LAGEN anpassen.')
            if sprache == 'en':
                if pid not in EN:
                    sys.exit(f'Englischer Name für {pid} fehlt – EN ergänzen.')
                namen.append(EN[pid])
            else:
                namen.append(pakete[pid]['name'])
        zeilen.append(f'    {lage}:[{",".join(js(n) for n in namen)}]')
    return '/* pakete:anfang */\n  var pakete={\n' + ',\n'.join(zeilen) + '\n  };\n  /* pakete:ende */'


def pakete_schreiben(katalog: dict) -> list[str]:
    pakete = {p['id']: p for p in katalog['pakete']}
    geaendert = []
    for datei, sprache in (('index.html', 'de'), ('en/index.html', 'en')):
        pfad = WURZEL / datei
        alt = pfad.read_text(encoding='utf-8')
        if not MARKE.search(alt):
            sys.exit(f'{datei}: Marken /* pakete:anfang */ … /* pakete:ende */ fehlen.')
        neu = MARKE.sub(lambda _: block(pakete, sprache), alt, count=1)
        if neu != alt:
            pfad.write_text(neu, encoding='utf-8')
            geaendert.append(datei)
    return geaendert



def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[1])
    ap.add_argument('--katalog', default=KATALOG)
    a = ap.parse_args()
    geaendert = pakete_schreiben(json.loads(laden(a.katalog)))
    print('Geändert: ' + ', '.join(geaendert) if geaendert else 'Alles aktuell.')


if __name__ == '__main__':
    main()
