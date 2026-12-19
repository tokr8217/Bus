# Busparkplatz

Werbefreies Parkplatz-Puzzle als Web-App fürs iPhone. Keine Werbung, kein Tracking, keine Abhängigkeiten.

## Spielprinzip

- Tippe einen Bus an: Er fährt in Pfeilrichtung los, wenn der Weg frei ist, und parkt in einer freien Haltebucht.
- Fahrgäste steigen der Reihe nach nur in Busse ihrer Farbe ein. Volle Busse fahren ab und machen die Bucht frei.
- Verloren ist das Level, wenn alle Buchten belegt sind und kein Bus zum nächsten Fahrgast passt.

220 Level mit steigender Schwierigkeit (größerer Parkplatz bis 8×10, mehr Busse und Farben, stärker gemischte Warteschlange).
Jedes Level mit Endziffer 1 ab Level 21 ist ein leichteres Level zum Durchatmen.

## Hilfen und Sterne

- **Zurück** nimmt den letzten Zug zurück (beliebig oft, inklusive eingestiegener Fahrgäste).
- **Hinweis** lässt den Bus aufleuchten, der als Nächstes sinnvoll ist (Lösungssuche in `logic.js`).
- **Speichern / Laden**: ein Speicherpunkt pro Level. Zusätzlich wird nach jedem Zug automatisch gespeichert,
  sodass das Spiel nach dem Schließen an derselben Stelle weitergeht.
- Sterne: ohne Hilfe 3, mit 1–3 Hilfen 2, sonst 1. Als Hilfe zählen Zurück, Hinweis und Laden.
Die Level werden mit festem Startwert erzeugt. Jeder Bus wird beim Bauen nur dort platziert, wo er freie Ausfahrt hat,
deshalb ist jedes Level lösbar. Der Fortschritt wird im Browser gespeichert (localStorage).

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
