# Ablago – Startseite

*[English](README.en.md)*

Quellcode der Startseite von **Ablago**, der Dokumentenablage für zu Hause und kleine Betriebe. Die Seite wird über GitHub Pages veröffentlicht.

- Ablago selbst: [motom001/dms](https://github.com/motom001/dms)
- Paketkatalog: [motom001/dms-registry](https://github.com/motom001/dms-registry)

## Grundsätze

- **Statisches HTML**, ohne Baustufe und ohne Abhängigkeiten. `index.html` lässt sich direkt im Browser öffnen.
- **Keine Cookies, kein Tracking, keine Statistik.** Die Seite lädt nichts von anderen Anbietern: Die Bildschirmfotos kommen aus dem Handbuch (help.ablago.app, ebenfalls GitHub Pages), alle anderen Bilder liegen hier im Repository, Schriften kommen vom Gerät der Besucher.
- **GitHub Pages** verarbeitet als Betreiber beim Aufruf technisch notwendige Daten wie die IP-Adresse. Darauf weist die Seite offen hin.
- **Barrierefrei:** guter Kontrast, Bedienung per Tastatur, „Bewegung reduzieren“ wird beachtet.
- **Hell und dunkel** nach der Einstellung des Geräts.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite (Deutsch) |
| `en/index.html` | Startseite (Englisch) |
| `impressum.html`, `datenschutz.html`, `code-signatur.html` | Impressum, Datenschutz und Code-Signatur (Deutsch) |
| `en/legal-notice.html`, `en/privacy.html`, `en/code-signing.html` | dieselben Seiten auf Englisch |
| `unterseite.css` | Gestaltung der Unterseiten: Kopf und Fuß wie auf der Startseite, dazwischen eine Textspalte |
| `.well-known/security.txt` | Kontakt für Sicherheitsmeldungen (RFC 9116) |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Symbole für Browser und Handy |
| `bilder/` | Bilder der Startseite |
| `bilder/verzeichnisse/` | Abzeichen der Verzeichnisse, die Ablago führen (Zeile „Zu finden bei“ ganz unten); hier gespeichert, damit nichts von anderen Anbietern geladen wird |
| `werkzeuge/aktualisieren.py` | Schreibt zu jeder Lebenslage („Ich habe ein Auto“) die Namen der passenden Pakete aus dem Paketkatalog in beide Startseiten (nach neuen oder umbenannten Paketen einmal laufen lassen) |
| `marke/` | **Logo und Farben für alle Repositories** – Dateien, Regeln und Rechte, siehe [marke/README.md](marke/README.md) |

## Stand

Online unter **https://ablago.app** (Deutsch) und **https://ablago.app/en/** (Englisch), mit Impressum, Datenschutz, Code-Signatur (für die Signatur der Windows-Programme über die SignPath Foundation) und `/.well-known/security.txt`. Die Paketnamen je Lebenslage kommen aus dem Katalog (`werkzeuge/aktualisieren.py`), die Bildschirmfotos aus dem Handbuch. Geplant: Unterseiten je Zielgruppe.

## Lizenz

Der Code steht unter der [Apache License 2.0](LICENSE). Name und Logo von Ablago sind davon nicht erfasst, siehe [NOTICE](NOTICE). Wer zum ersten Mal einen Pull Request einreicht, stimmt einmalig dem [Contributor License Agreement (CLA)](https://github.com/motom001/dms-grundlagen/blob/main/mitmachen/cla.md) zu; ein Bot fragt im Pull Request danach.
