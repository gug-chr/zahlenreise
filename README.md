# Zahlenreise

Mathe-Lernapp für Kinder der 1. und 2. Klasse (Schweiz, Lehrplan 21, angelehnt an das Schweizer Zahlenbuch).
Progressive Web App: läuft auf dem iPad wie eine normale App, offline, ohne Konto, ohne Werbung, ohne Kosten.
Alle Lernstände bleiben auf dem Gerät.

## Auf dem iPad installieren

1. Auf dem iPad **Safari** öffnen (nicht Chrome) und die Adresse der App aufrufen:
   `https://gug-chr.github.io/zahlenreise/`
2. Unten bzw. oben auf das **Teilen-Symbol** (Quadrat mit Pfeil) tippen.
3. **«Zum Home-Bildschirm»** wählen, Name «Zahlenreise» lassen, **Hinzufügen**.
4. Ab jetzt die App immer über das neue Symbol auf dem Home-Bildschirm starten.
   Beim ersten Start einmal mit Internet öffnen, danach funktioniert sie auch offline.

Tipps:
- Vorlesen: Die App nutzt die Sprachausgabe des iPads. Eine schönere Stimme gibt es unter
  *Einstellungen > Bedienungshilfen > Gesprochene Inhalte > Stimmen > Deutsch* (z. B. eine Schweizer Stimme laden).
- Ton: Der Stummschalter bzw. die Lautstärke des iPads gilt auch für die App.
- Geführter Zugriff (*Einstellungen > Bedienungshilfen > Geführter Zugriff*) hält das Kind in der App.

## Elternbereich

Auf der Profilseite die Kachel **«Eltern»** etwa eine Sekunde gedrückt halten und die Einmaleins-Rechnung lösen.
Dort gibt es: Übersicht und Stärken pro Kind, Lernwelten ein/aus, Startpunkt (Anfang/Mitte 1. Klasse, 2. Klasse),
Stufe pro Kompetenz, Tempo, Rundenlänge, Vorlesen, Profile verwalten und **Datensicherung** (bitte ab und zu speichern).

## Lernwelten

| Welt | Inhalt | Öffnet sich |
| --- | --- | --- |
| Zahlenland, Plus-Insel, Minus-Berg, Rätselwald, Zwanzigerstadt | Zahlenraum bis 20, Zahlenmauern, Lücken, drei Zahlen | nacheinander |
| Hunderterland | Zehner und Einer im Hunderterfeld, Reihen, Zahlenstrahl, Plus, Minus, Ergänzen bis 100 | nach der halben Zwanzigerstadt |
| Mal-Garten | Mal-Bilder, Mal-Reihen, Teilen | nach 30 % Hunderterland |
| Entdeckerdorf | Muster, Formen, Längen, Geld, Rechengeschichten | nach 35 % Zahlenland |
| Uhrenland | Eigene Karte: Tagesablauf, Stunden, halbe und Viertelstunden, Minuten, Digitaluhr, Zeitdauer | immer offen |

Im Elternbereich lassen sich alle Welten sofort öffnen.

Sterne: 1 für die fertige Runde, 1 für sorgfältiges Arbeiten, 1 für eine neue Stufe. Ist jede Aufgabe richtig, gibt es immer 3.

## Speedland

Immer offen, zählt nicht zum Lernweg (Stufen der Kompetenzen bleiben unverändert). Zahlenraum bis 5, 10 oder 20, vier Formate:

- **Punkte-Blitz:** 12 Aufgaben. Die Punkte blitzen auf, die Antwort wird eingetippt. Richtig = nächstes Mal kürzer (3 s bis 0,3 s), falsch = etwas länger.
- **Punkte-Minute, Rechen-Minute, Mix-Minute:** 60 Sekunden lang möglichst viele Aufgaben, Antwort mit einem Tipp. Minus kommt vor, sobald der Minus-Berg offen ist.

Rekorde gelten pro Kind, Format und Zahlenraum. Abschaltbar im Elternbereich unter Lernwelten.

## Uhrenland

Acht Stationen mit je drei Stufen. Das Kind darf jede Station antippen, sein Tier steht bei der empfohlenen.
Der kurze rote Zeiger ist die **Stunden-Schnecke**, der lange blaue die **Minuten-Maus**. Die Zeiger sind wie bei einer echten Uhr verbunden.

1. **Mein Tag:** Tagesablauf ordnen, Tageszeiten, was dauert länger?
2. **Stunden-Schnecke:** Zahlen aufs Zifferblatt setzen, nur mit dem Stundenzeiger lesen
3. **Volle Stunden**, 4. **Halbe Stunden** («halb vier» = der halbe Weg zur Vier), 5. **Viertelstunden** (zuerst «nach», dann «vor»)
6. **Minuten-Maus:** Fünfersprünge, 7. **Digitaluhr:** auch 13 bis 23 Uhr, 8. **Zeitreise-Zug:** Zeitdauer in Stunden

- Vor jeder neuen Stufe läuft ein kurzer Erklärfilm, oft mit einem Schritt zum Mitmachen. Der Film-Knopf zeigt ihn nochmals.
- Nach einem Fehler sagt die App, worauf das Kind schauen soll, und die Uhr blendet die passende Hilfe ein.
- Ist eine Station geschafft, leuchtet ein Fenster am Uhrturm. Ein Tipp auf den Turm sagt die echte Uhrzeit.
- **Spieluhr:** ein ganzer Tag zum Drehen. **Uhren-Paare:** Memory (1 Stern pro Runde). **Zeitgefühl:** 5, 10 oder 20 Sekunden spüren, ohne Sterne.

Der frühere Lernstand des Themas «Uhr» im Entdeckerdorf wird beim ersten Start automatisch übernommen.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `index.html`, `manifest.webmanifest`, `sw.js` | App-Hülle, Installation, Offline-Speicher |
| `js/curriculum.js` | Welten, Kompetenzen, Stufen und Aufgaben-Generatoren |
| `js/engine.js` | Adaptives Lernsystem (Stufen, Auffrischen, Rundenzusammenstellung, Sterne) |
| `js/store.js` | Lokale Speicherung, Sicherung, Import/Export |
| `js/tasks.js`, `js/ui.js` | Aufgabendarstellung, Zehnerpunkte, Zahlenstrahl, Zifferntastatur, Sprache, Töne |
| `js/visuals.js` | Bilder in den Aufgaben: Formen, Geld, Lineal, Gruppen |
| `js/main.js`, `js/parents.js`, `js/avatars.js` | Bildschirme, Elternbereich, Profilbilder |
| `js/speed.js`, `js/speedland.js` | Speedland: Regeln und Aufgaben, Bildschirme |
| `js/uhr-skills.js`, `js/uhr-tasks.js` | Uhrenland: Aufgaben, Erklärfilme, Darstellung |
| `js/uhr.js`, `js/zeit.js`, `js/uhr-art.js`, `js/uhrenland.js`, `css/uhr.css` | Ziehbare Uhr, Uhrzeiten in Worten, Zeichnungen, Karte und Spiele |
| `js/basics.js` | Kleine gemeinsame Helfer |
| `tests/run-tests.mjs` | Prüft alle Aufgaben auf Korrektheit und simuliert das Lernsystem (`node tests/run-tests.mjs`) |

Neue Version veröffentlichen: Dateien ändern, in `sw.js` die `VERSION` erhöhen, hochladen.
Das iPad holt sich die neue Version beim nächsten Start mit Internet (eventuell zweimal öffnen).

## Lizenzen

Schrift: [Fredoka](https://fonts.google.com/specimen/Fredoka) unter der SIL Open Font License 1.1, als Datei in `fonts/` eingebaut, damit die App offline läuft.
Alle Illustrationen und Profilbilder sind eigens für diese App gezeichnet (SVG im Code).
