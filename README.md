# Busparkplatz

Werbefreies Parkplatz-Puzzle als Web-App fürs iPhone. Keine Werbung, kein Tracking, keine Abhängigkeiten.

## Spielprinzip

- Tippe einen Bus an: Er fährt in Pfeilrichtung los, wenn der Weg frei ist, und parkt in einer freien Haltebucht.
- Fahrgäste warten in einer geschwungenen Schlange und steigen der Reihe nach nur in Busse ihrer Farbe ein.
  Volle Busse fahren ab und machen die Bucht frei.
- Verloren ist das Level, wenn alle Buchten belegt sind und kein Bus zum nächsten Fahrgast passt.
- Sind mindestens so viele Buchten frei, wie noch Busse auf dem Parkplatz stehen, fahren die restlichen Busse
  automatisch und doppelt so schnell in die Buchten. Zum Sieg gibt es Konfetti und Feuerwerk.

220 Level mit steigender Schwierigkeit: Der Parkplatz wächst von 6×8 bis 12×14 Feldern, bekommt Durchfahrten
und abgeschnittene Ecken, bis etwa 35 Busse und 8 Farben. Jedes Level mit Endziffer 1 ab Level 21 ist leichter.

### Schwierigkeit

Die Grundschwierigkeit steigt von Insel zu Insel. Innerhalb einer Insel gibt es drei Stufen: das letzte Level
ist immer super schwierig, etwa 20 % sind schwierig, etwa 10 % super schwierig (aufgerundet), der Rest normal.
Schwierigere Level haben mehr Busse und Farben und zusätzliche Spielelemente und bringen das 1,5-Fache bzw.
Doppelte an Münzen. Auf der Inselkarte zeigen Metallplaketten die Stufe: Silber normal, Orange schwierig,
Rot mit Krone super schwierig; geschaffte Level haben einen Goldrand und ein Sternenband.

### Bustypen

| Typ | Felder | Plätze |
|---|---|---|
| Kleinbus | 2 | 8 |
| Linienbus | 3 | 16 |
| Gelenkbus (mit Faltenbalg) | 4 | 24 |
| Doppeldecker (helles Dach) | 4 | 32 |

Die Zahl auf dem Dach zeigt die Plätze. Fahrgäste steigen in Gruppen von bis zu 8 ein.

### Spielelemente

Jedes Element wird beim ersten Auftreten kurz erklärt. Ab Level 125 werden sie gemischt.

- **Baustelle** (ab Level 25): Pylonen sperren Felder und verschwinden nach einer angezeigten Zahl von Zügen.
- **Schranke** (ab Level 50): sperrt eine Ausfahrt am Rand und öffnet sich nur bei jedem x-ten Zug.
- **Verdeckte Busse** (ab Level 75): zeigen Farbe und Platzzahl erst, wenn ihr Weg frei ist.
- **Fluss mit Fähre** (ab Level 100): Die Fähre wechselt nach jedem Zug das Ufer. Wer über den Fluss muss,
  kann nur losfahren, wenn die Fähre an seinem Ufer liegt.
- Kann gerade kein Bus fahren, vergehen automatisch Wartezüge.

### Lösbarkeit

Jeder Bus wird beim Bauen nur dort platziert, wo er freie Ausfahrt hat. Ohne zeitabhängige Elemente ist jedes
Level damit lösbar. Mit Elementen prüft die Lösungssuche jedes Level vorab. Welcher Bauversuch pro Level gültig
ist, steht in der Tabelle `AT` in `logic.js`. Nach Änderungen an Levelbau oder Lösungssuche mit
`node tools/attempts.js` neu berechnen. Der Fortschritt wird im Browser gespeichert (localStorage).

## Inseln

Die 220 Level verteilen sich auf 22 Inseln mit je 5 bis 15 Leveln (`world.js`). Es gibt 11 Inselthemen
(Stadt, Strand, Wald, Hafen, Wüste, Herbst, Schnee, Tropen, Berge, Vulkan, Nacht), jeweils zweimal: erst bei Tag,
dann am Abend (die Nachtstadt am Morgen). Jede Insel ändert Himmel, Untergrund mit Deko, Haltestellenbelag,
Gehweg, Buchten und Werkzeugleiste. Die Inselkarte (Knopf oben links) zeigt Fortschritt und Sterne je Insel.

Ist eine Insel komplett gelöst, gibt es eine Truhe je nach Sternquote: Bronze (40 Münzen), Silber ab 67 %
(80 Münzen und 1 Bonus), Gold ab 90 % (150 Münzen und 2 Boni). Wer später mehr Sterne holt, bekommt die Differenz.

## Täglich wiederkommen und Fortschritt

Auf der Inselkarte stehen rechts die Knöpfe Täglich, Shop, Event, Challenge, Profil und Optionen. Ein roter Punkt zeigt, dass dort etwas wartet.

- **Wochenevent:** Jede Woche (ab Montag) gibt es eine Sonderinsel mit eigenem Look und 7 Leveln. Die Level schalten nacheinander frei, ihre Schwierigkeit richtet sich nach deinem Fortschritt. Sind alle 7 geschafft, öffnet sich die Event-Truhe mit 200 Münzen, 2 Boni und 1 Lackierung.
- **Tägliche Challenge:** Jeden Tag ein neues Level. Die Zeit läuft mit, es gibt aber kein Zeitlimit. Gemessen wird die Bestzeit des Tages und die beste Zeit überhaupt. Der erste Abschluss am Tag bringt 30 Münzen. Die Uhr pausiert, solange die App im Hintergrund ist.
- **Siegesserie:** Jeder Sieg ohne Hilfe verlängert die Serie (Flamme im Kopf). Ab dem 2. Sieg in Folge gibt es Bonusmünzen: 5, 10, 15, höchstens 20 pro Sieg. Diese Ereignisse beenden die Serie: ein verlorenes Level, ein Neustart nach den ersten Zügen oder ein Sieg mit Hilfe.
- **Erfolge:** 23 Abzeichen, zum Beispiel für Level, 3-Sterne-Level, Inseln, Truhen, Serien, Fahrgäste, Gebäude und das Album. Jedes bringt einmalig Münzen.
- **Album:** 12 Lackierungen als Dachmuster, die Busfarbe bleibt erkennbar. Sie kommen aus Truhen: Inseltruhe und Tagestruhe mit 35 % Chance, Event-Truhe immer. Ist das Album voll, gibt es stattdessen 50 Münzen. Eine Lackierung kann im Profil aktiviert werden und gilt dann für alle Busse.
- **Inselausbau:** Im Inselfenster kann man für Münzen ein Windrad, ein Riesenrad, einen Heißluftballon, einen Spielplatz, ein Strandcafé und einen Leuchtturm bauen. Die Gebäude stehen danach auf der Karte.

Event- und Challenge-Level zählen nicht für den Inselfortschritt. Speichern und Laden gibt es dort nicht.

## Bedienung und Look

- **Vorschau:** Oben in der Haltestelle steht „Nächste“ mit den nächsten drei Farbgruppen und der Zahl der Fahrgäste.
- **Leiste:** Unten liegen vier große Knöpfe: Zurück, Hinweis, Boni, Neustart. Neustart fragt nach, wenn schon Züge gemacht wurden. Speichern und Laden stehen im Zahnrad-Menü unter „Spielstand“.
- **Meldungen** erscheinen oben als Banner und verdecken keine Busse.
- **Tutorial:** Für neue Spieler zeigen in Level 1 eine Hand und Sprechblasen, was zu tun ist. Bei neuen Elementen (Schranke, Fähre, Weiche usw.) zeigt die Hand direkt auf das Element. Über das Zahnrad lässt sich das Tutorial mit „Nochmal zeigen“ wiederholen.
- **Farbsymbole:** Ein Schalter im Zahnrad-Menü blendet auf Bussen, Fahrgästen und in der Vorschau Symbole ein (Kreis, Quadrat, Dreieck, Plus, Raute, Stern, Herz, Kreuz). So lassen sich die Farben auch ohne Farbsehen unterscheiden. Der Schalter ist standardmäßig aus.
- **Animationen:**
  - Fahrgäste laufen in den Bus, und der Bus federt beim Einsteigen.
  - Beim Losfahren steigen Staubwölkchen auf.
  - Die Karte zoomt in das gewählte Level.
  - Das Siegfenster zeigt den Fortschritt zur Inseltruhe.
- **Kulisse:** Am Parkplatz ziehen Wolkenschatten und Vögel vorbei. Je nach Insel kommen Schmetterlinge, Schnee, fallendes Laub, Asche oder Glühwürmchen dazu.
- **Bewegung reduzieren:** Ist die iPhone-Einstellung „Bewegung reduzieren“ aktiv, entfallen diese Animationen.

## Technik: Hintergrund-Thread für Hinweise

Der Hinweis-Löser läuft in einem eigenen Hintergrund-Thread (Web Worker), also auf einem anderen CPU-Kern. Die Oberfläche bleibt beim Suchen flüssig. Hat man inzwischen weitergespielt, wird das Ergebnis verworfen. Erlaubt die Umgebung keinen Worker, rechnet das Spiel wie bisher im Hauptthread.

## Musik, Sound und Vibration

`audio.js` erzeugt eine eigene Chiptune-Melodie und alle Soundeffekte per Web Audio, ohne Audiodateien.
Im Einstellungsmenü (Zahnrad) lassen sich Musik, Soundeffekte und Vibration schalten und die Lautstärken regeln.
Vibration: Android über `navigator.vibrate`; iPhone ab iOS 18 über einen inoffiziellen Weg
(Antippen eines versteckten Safari-Schalters), der nicht auf jedem Gerät wirkt.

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
| `audio.js` | Musik, Soundeffekte, Vibration |
| `world.js` | Inseln, Themen, Inselgrafiken |
| `manifest.webmanifest` | Web-App-Manifest |
| `sw.js` | Offline-Cache |
| `icon*.png`, `icon.svg` | App-Icons |
