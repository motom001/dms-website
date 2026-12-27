# Ablago – Startseite

*[English](README.en.md)*

Quellcode der Startseite von **Ablago**, der Dokumentenablage für zu Hause und kleine Betriebe. Die Seite wird über GitHub Pages veröffentlicht.

- Ablago selbst: [motom001/dms](https://github.com/motom001/dms)
- Paketkatalog: [motom001/dms-registry](https://github.com/motom001/dms-registry)

## Grundsätze

- **Statisches HTML**, ohne Baustufe und ohne Abhängigkeiten. `index.html` lässt sich direkt im Browser öffnen.
- **Keine Cookies, kein Tracking, keine Statistik.** Die Seite lädt nichts von anderen Anbietern: Die Bildschirmfotos kommen aus dem Handbuch (help.ablago.app, ebenfalls GitHub Pages), alle anderen Bilder liegen hier im Repository, die Schriften unter `schriften/`.
- **GitHub Pages** verarbeitet als Betreiber beim Aufruf technisch notwendige Daten wie die IP-Adresse. Darauf weist die Seite offen hin.
- **Barrierefrei:** guter Kontrast, Bedienung per Tastatur, „Bewegung reduzieren“ wird beachtet.
- **Hell und dunkel** nach der Einstellung des Geräts.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html`, `en/index.html` | Allgemein: was Ablago ist, die Wege zu Privat und Beruflich, Grundsätze, erste Schritte, Herkunft des Namens |
| `privat.html`, `en/personal.html` | Privat: der Schreibtisch voller Post |
| `beruflich.html`, `en/business.html` | Beruflich: Anwendungsfälle, Rechte, Sicherheit, Größe, Installation |
| `start.css` | Grundlage aller drei Bereiche und Gestaltung der privaten Seite |
| `bereiche.css` | Gestaltung von Allgemein und Beruflich |
| `start.js`, `szene.js` | Verhalten der privaten Seite; alle Texte stehen in den Seiten selbst |
| `beruflich.js` | Verhalten der beruflichen Seite: Weg einer Rechnung, Rolle wählen |
| `schriften/` | Schriften aller Seiten mit ihren Lizenzen (alle SIL Open Font License 1.1) |
| `impressum.html`, `datenschutz.html`, `code-signatur.html` | Impressum, Datenschutz und Code-Signatur (Deutsch) |
| `en/legal-notice.html`, `en/privacy.html`, `en/code-signing.html` | dieselben Seiten auf Englisch |
| `laender.html`, `en/countries.html`, `laender.css` | Der Länder-Reisepass: welches Land welche Stempel hat |
| `werkzeuge/laender.py` | Schreibt die Passseiten aus `laender.json` im [Paketkatalog](https://github.com/motom001/dms-registry); nach einer Änderung dort einmal laufen lassen |
| `unterseite.css` | Gestaltung der Unterseiten: eine Textspalte zwischen Kopf und Fuß |
| `rahmen.css`, `werkzeuge/rahmen.py` | **Gemeinsamer Kopf und Fuß aller Ablago-Seiten**, siehe unten |
| `404.html` | Seite „nicht gefunden“, Deutsch und Englisch |
| `.well-known/security.txt` | Kontakt für Sicherheitsmeldungen (RFC 9116) |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Symbole für Browser und Handy |
| `bilder/` | Bilder der Startseite |
| `bilder/verzeichnisse/` | Abzeichen der Verzeichnisse, die Ablago führen (Zeile „Zu finden bei“ ganz unten); hier gespeichert, damit nichts von anderen Anbietern geladen wird |
| `werkzeuge/aktualisieren.py` | Schreibt zu jeder Lebenslage („Ich habe ein Auto“) die Namen der passenden Pakete aus dem Paketkatalog in die private Seite, Deutsch und Englisch (nach neuen oder umbenannten Paketen einmal laufen lassen) |
| `marke/` | **Logo und Farben für alle Repositories** – Dateien, Regeln und Rechte, siehe [marke/README.md](marke/README.md) |

## Drei Bereiche

| Bereich | Für wen | Aussehen |
|---|---|---|
| **Allgemein** | alle, die Ablago zum ersten Mal sehen | ruhig, weiß und blau |
| **Privat** | Haushalte und Familien | bunt und verspielt |
| **Beruflich** | Selbständige, Betriebe und ihre IT | sachlich: gerade Kanten, eine Farbe, keine Handschrift |

Die Unterpunkte im Kopf stehen in `werkzeuge/rahmen.py` (`UNTER`). Zahlen und Zusagen auf der beruflichen Seite kommen aus dem Handbuch und dem Lasttest; ändert sich dort etwas, bitte hier nachziehen.

## Die Idee der privaten Seite

Ein Schreibtisch voller Post. Ein Brief der Stadtwerke wandert durch die ganze Seite: Er liegt im Stapel, wird **abgelegt**, **behalten**, meldet sich übers Jahr und das Papier darf am Ende **losgelassen** werden. Der Brief zeigt denselben Vertrag wie das Bildschirmfoto aus dem Handbuch (Stromvertrag, 98 €, Kündigung bis 30.09.2027). Ändern sich die Beispieldaten dort, bitte den Brief anpassen.

Die Farben sind das Blau und der Bernstein aus dem Logo und die Farben von Durchschlagpapier. Papier bleibt auch im Dunkeln hell.

## Kopf und Fuß für alle Seiten

Webseite, Hilfe, Videos und Katalog zeigen denselben Kopf und denselben Fuß. Links, Texte und Reihenfolge stehen nur in `werkzeuge/rahmen.py`, die Gestaltung nur in `rahmen.css`. Nach einer Änderung:

```sh
python3 werkzeuge/rahmen.py                                                          # die Seiten hier
python3 werkzeuge/rahmen.py --bereich hilfe   --nach ../dms-grundlagen/site/rahmen
python3 werkzeuge/rahmen.py --bereich katalog --nach ../dms-registry/werkzeuge/rahmen
python3 werkzeuge/rahmen.py --bereich videos  --nach ../dms/docs/handbuch/videos/seite/rahmen
```

Mit `--pruefen` vergleicht das Werkzeug nur und meldet Abweichungen. Die Teile in den anderen Repositories sind erzeugt; dort bitte nicht von Hand ändern.

## Stand

Online unter **https://ablago.app** (Deutsch) und **https://ablago.app/en/** (Englisch), mit Impressum, Datenschutz, Code-Signatur (für die Signatur der Windows-Programme über die SignPath Foundation) und `/.well-known/security.txt`. Die Paketnamen je Lebenslage kommen aus dem Katalog (`werkzeuge/aktualisieren.py`), die Bildschirmfotos aus dem Handbuch.

## Lizenz

Der Code steht unter der [Apache License 2.0](LICENSE). Name und Logo von Ablago sind davon nicht erfasst, siehe [NOTICE](NOTICE). Wer zum ersten Mal einen Pull Request einreicht, stimmt einmalig dem [Contributor License Agreement (CLA)](https://github.com/motom001/dms-grundlagen/blob/main/mitmachen/cla.md) zu; ein Bot fragt im Pull Request danach.
