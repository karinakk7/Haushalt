# Haushalts-Quest 🎮

Ein 8-Bit-Retro-Spiel für euren Haushaltsplan: Aufgaben erledigen, Good-Noodle-Punkte
sammeln, Meilenstein-Belohnungen freischalten — plus Kalender, Einkaufsliste und Reminder.

## Projektstruktur

```
hauswoche-app/
├── index.html          Landingpage — Charaktererstellung
├── game.html            Hauptspiel — Aufgaben abhaken, Punkte-Legende
├── achievements.html    Punkte-Zeitstrahl, Krone, Belohnungen
├── calendar.html        Kalender
├── shopping.html        Einkaufsliste
├── reminders.html       Reminder
├── setup.sql             Datenbank-Setup für Supabase
├── css/
│   ├── variables.css     Farben, Fonts, Design-Tokens
│   ├── base.css          Reset, Navigation, Buttons, Panels (gemeinsam)
│   ├── landing.css / game.css / achievements.css / calendar.css / shopping.css / reminders.css
└── js/
    ├── config.js         Supabase-Zugangsdaten (hier eintragen!)
    ├── supabaseClient.js Zentrale Datenzugriffs-Funktionen
    ├── nav.js             Gemeinsame Top-Navigation
    └── landing.js / game.js / achievements.js / calendar.js / shopping.js / reminders.js
```

Jede Seite hat ihre eigene HTML-, CSS- und JS-Datei — `variables.css`, `base.css`,
`supabaseClient.js` und `nav.js` sind gemeinsam genutzt.

## 1. Supabase-Projekt einrichten

1. Auf [supabase.com](https://supabase.com) ein neues (kostenloses) Projekt anlegen.
2. Im Dashboard unter **SQL Editor** die Datei `setup.sql` komplett einfügen und ausführen.
   Das legt alle Tabellen, die Basis-Aufgaben und den `avatars`-Storage-Bucket an.
3. Unter **Project Settings → API** die **Project URL** und den **anon public Key** kopieren.
4. In `js/config.js` eintragen:
   ```js
   const SUPABASE_URL = "https://DEIN-PROJEKT.supabase.co";
   const SUPABASE_ANON_KEY = "DEIN-ANON-KEY";
   ```

## 2. Lokal testen (VS Code + Live Server)

Einfach den Ordner in VS Code öffnen und `index.html` mit **Live Server** starten,
wie gewohnt. Kein Build-Schritt nötig — reines HTML/CSS/JS.

## 3. Deployen (GitHub Desktop + Netlify)

Wie beim Hochzeits-Album: Ordner als Repo in GitHub Desktop committen/pushen,
in Netlify mit dem Repo verbinden — läuft automatisch bei jedem Push neu.

## Spielregeln, die die App abbildet

- **Charaktere**: 2 Slots, Gamertag + optionales Profilbild (Upload landet im
  `avatars`-Bucket).
- **Aufgaben & Punkte**: Basis-Liste ist per SQL vorbefüllt, weitere Sonderfälle
  lassen sich direkt im Spiel unter der aufklappbaren Punkte-Legende hinzufügen
  (inkl. Punktwert). Jede erledigte Aufgabe wird geloggt (mit Rückgängig-Funktion).
- **Punktestand**: wird aus dem Log des laufenden Kalenderjahres berechnet —
  dadurch **resettet er automatisch zum 1. Januar**, ohne dass ihr etwas
  manuell zurücksetzen müsst. Die Historie bleibt erhalten.
- **Krone**: zeigt sich automatisch bei dem Charakter mit den meisten Punkten
  im laufenden Jahr (bei Gleichstand keine Krone).
- **Meilensteine**: alle 50 Punkte (in `js/config.js` unter `MILESTONE_STEP`
  änderbar) gibt es eine Belohnung vom jeweils anderen Spieler — 5 €, 10 €, 15 €
  usw. (Betrag pro Stufe unter `MILESTONE_EURO_PER_STEP` einstellbar). Erreichte
  Belohnungen lassen sich auf der Achievements-Seite als „ausgezahlt“ markieren.

## Design

8-Bit/NES-Look mit `Press Start 2P` (Überschriften) und `VT323` (Fließtext),
scharfen Pixelkanten, hartem Schlagschatten auf Buttons/Panels und einem
dezenten CRT-Scanline-Overlay.

## Anpassen

- Farben/Fonts: `css/variables.css`
- Basis-Aufgaben: direkt in Supabase in der Tabelle `tasks`, oder über
  `setup.sql` vor dem ersten Ausführen anpassen.
