#!/usr/bin/env python3
"""
Hält die Startseite auf dem Stand von Ablago – ohne Baustufe für die Seite selbst.

**Paketkästen** („Tipp an, was auf dich zutrifft“): Welche Pakete zu welcher Lebenslage gehören, steht
unten in LAGEN. Name und Text kommen aus dem Paketkatalog (`katalog.json`, erster Satz der
Beschreibung); die englische Seite nimmt die Texte aus EN, bis der Katalog selbst Englisch kann.
Das Ergebnis steht zwischen `/* pakete:anfang */` und `/* pakete:ende */` in index.html und
en/index.html.

Aufruf:
  python3 werkzeuge/aktualisieren.py [--katalog <datei oder URL>]

Ohne --katalog nimmt das Werkzeug den veröffentlichten Katalog. Nach einer neuen Paketversion mit neuem
Text einmal laufen lassen und das Ergebnis als Pull Request einreichen.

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

# Lebenslage → (Symbol, Paket-Id). Reihenfolge = Reihenfolge der Kästen.
LAGEN = {
    'alltag': [('haus', 'haushalt'), ('dokument', 'vertraege'), ('dokument', 'rechnung_bestellung'), ('text', 'texterkennung')],
    'auto': [('auto', 'fahrzeuge'), ('auto', 'fahrzeuge.kba'), ('text', 'barcodes')],
    'haus': [('sonne', 'haus'), ('dokument', 'vertraege'), ('archiv', 'pdfa')],
    'vermieten': [('schluessel', 'vermietung'), ('dokument', 'rechnung_bestellung'), ('dokument', 'office_email')],
    'betrieb': [('dokument', 'rechnung_bestellung'), ('betrieb', 'kontierung'), ('archiv', 'pdfa'), ('sicherung', 'sicherung_webdav')],
    'scannen': [('text', 'texterkennung'), ('dokument', 'trennblatt'), ('dokument', 'leerseiten'), ('archiv', 'bildformate')],
}

# Englische Namen und Texte, solange der Katalog nur Deutsch hat.
EN = {
    'haushalt': ('Household', 'The typical documents of a household – work, pensions, purchases and more – with deadlines, views and examples.'),
    'vertraege': ('Contracts', 'One folder type for all contracts, at home and at work.'),
    'rechnung_bestellung': ('Invoices and orders', 'Invoices, receipts, credit notes and orders – incoming and outgoing, with delivery notes and line items.'),
    'texterkennung': ('Text recognition', 'Makes scanned PDFs and photos searchable, in German and English; more languages as add-ons.'),
    'fahrzeuge': ('Vehicles', 'Car, motorbike, motorhome and trailer with inspection date, keeper, registration, insurance and all invoices.'),
    'fahrzeuge.kba': ('Vehicles – KBA lookup', 'Fetches data from the German Federal Motor Transport Authority at the push of a button.'),
    'barcodes': ('Barcodes', 'Reads QR codes and barcodes on your documents.'),
    'haus': ('House', 'Property, maintenance and meter readings – so heating, chimney and smoke alarms are serviced on time.'),
    'pdfa': ('PDF/A', 'Stores an archive version as PDF/A with every document – searchable and readable for many years.'),
    'vermietung': ('Letting', 'Rental properties, flats and service charge statements – for landlords with a few flats.'),
    'office_email': ('Office and email', 'Makes Word, Excel, PowerPoint and OpenDocument files, text files and emails searchable.'),
    'kontierung': ('Account assignment', 'Cost centres, cost units, ledger accounts and tax codes for the business.'),
    'sicherung_webdav': ('Backup target WebDAV', 'Takes every Ablago backup off-site – to a Nextcloud, a NAS or storage at a hosting provider.'),
    'trennblatt': ('Separator sheet', 'Splits a pile of letters scanned in one go into single posts at printed separator sheets.'),
    'leerseiten': ('Blank pages', 'Recognises blank pages in new post, such as the back sides of double-sided scans, and marks them.'),
    'bildformate': ('Image formats', 'Makes TIFF scans (also multi-page), WebP, GIF and BMP visible in Ablago – with a thumbnail.'),
}


MARKE = re.compile(r'(/\* pakete:anfang \*/).*?(/\* pakete:ende \*/)', re.S)


def laden(quelle: str) -> bytes:
    if re.match(r'https?://', quelle):
        with urllib.request.urlopen(quelle, timeout=60) as antwort:
            return antwort.read()
    return Path(quelle).read_bytes()


def erster_satz(text: str) -> str:
    m = re.match(r'(.+?[.!?])(\s|$)', text.strip())
    return (m.group(1) if m else text).strip()


def js(text: str) -> str:
    return json.dumps(text, ensure_ascii=False)


def block(pakete: dict, sprache: str) -> str:
    zeilen = []
    for lage, liste in LAGEN.items():
        kaesten = []
        for symbol, pid in liste:
            if pid not in pakete:
                sys.exit(f'Paket {pid} (Lage {lage}) fehlt im Katalog – LAGEN anpassen.')
            if sprache == 'en':
                if pid not in EN:
                    sys.exit(f'Englischer Text für {pid} fehlt – EN ergänzen.')
                name, text = EN[pid]
            else:
                name, text = pakete[pid]['name'], erster_satz(pakete[pid]['beschreibung'])
            kaesten.append(f'[{js(symbol)},{js(name)},{js(text)}]')
        zeilen.append(f'    {lage}:[{",".join(kaesten)}]')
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
