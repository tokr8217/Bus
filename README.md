# Busparkplatz

Werbefreies Parkplatz-Puzzle als Web-App fürs iPhone. Keine Werbung, kein Tracking, keine Abhängigkeiten.

## Spielprinzip

- Tippe einen Bus an: Er fährt in Pfeilrichtung los, wenn der Weg frei ist, und parkt in einer freien Haltebucht.
- Fahrgäste steigen der Reihe nach nur in Busse ihrer Farbe ein. Volle Busse fahren ab und machen die Bucht frei.
- Verloren ist das Level, wenn alle Buchten belegt sind und kein Bus zum nächsten Fahrgast passt.

220 Level mit steigender Schwierigkeit (größerer Parkplatz bis 8×10, mehr Busse und Farben, stärker gemischte Warteschlange).
Jedes Level mit Endziffer 1 ab Level 21 ist ein leichteres Level zum Durchatmen.

## Hilfen, Münzen und Boni

- **Münzen:** Jeder Sieg bringt 10 Münzen pro Stern; eine Wiederholung bringt ein Drittel davon.
  Beim ersten Start mit dieser Version gibt es 50 Münzen plus eine Gutschrift für schon gewonnene Level.
- **Zurück** (5 Münzen) nimmt den letzten Zug zurück, beliebig oft.
- **Hinweis** (10 Münzen) lässt den Bus aufleuchten, der als Nächstes sinnvoll ist (Lösungssuche in `logic.js`).
  Reichen die Münzen nicht, gehen Zurück und Hinweis trotzdem, kosten dann aber einen Stern.
- **Speichern / Laden:** ein Speicherpunkt pro Level, Laden ist kostenlos. Zusätzlich wird nach jedem Zug
  automatisch gespeichert, sodass das Spiel nach dem Schließen an derselben Stelle weitergeht.
- **Boni** (im Shop kaufen, im Level einsetzen; jeder Einsatz zählt als Hilfe):
  - Kran (60): hebt einen beliebigen Bus in eine freie Bucht, auch zugeparkt.
  - Extra-Bucht (100): eine zusätzliche Bucht bis Levelende, höchstens 2 pro Level.
  - Bus verschwinden lassen (80): ein Bus verschwindet samt seinen wartenden Fahrgästen.
  - Warteschlange sortieren (50): Wartende, die in geparkte Busse passen, rücken nach vorn.
- **Sterne:** ohne Hilfe 3, mit 1–3 Hilfen 2, sonst 1.

## Auf dem iPhone installieren

1. Die Dateien über HTTPS ausliefern (z. B. GitHub Pages, Netlify, eigener Server).
2. Die Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“.
3. Danach startet das Spiel im Vollbild und funktioniert auch offline (Service Worker `sw.js`).

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Darstellung und Bedienung |
| `logic.js` | Spiellogik: Levelbau, Züge, Lösungssuche |
| `manifest.webmanifest` | Web-App-Manifest |
| `sw.js` | Offline-Cache |
| `icon*.png`, `icon.svg` | App-Icons |
