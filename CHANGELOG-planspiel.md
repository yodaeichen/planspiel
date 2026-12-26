# Changelog Planspiel

Änderungen gegenüber dem Ursprungsprojekt [hpi-sam/fuesim-digital](https://github.com/hpi-sam/fuesim-digital).
Der Changelog von Upstream steht in `CHANGELOG.md`. Versionierung: SemVer, Version in `VERSION`.

## [0.6.0] – 2026-12-26 (Testing/Entwicklung)

### Hinzugefügt
- Fahrzeuge der übrigen Löschgruppen der Feuerwehr Kreuztal nach den Angaben der Fahrzeugseiten, mit gezeichneten Seitenansichten: **LF 10**, **MLF**, **LF 20/1** (3000 l Wasser, 200 l Schaum, Dachwerfer), **GW-L** (Rollcontainer, Ladebordwand), **PKW** (Pick-up), **MTW**.
- Neue Material-Vorlagen: Löschwassertank 1.200 l, Schaummitteltank 200 l, Dachwerfer 1.200 l/min, Rollcontainer (5 Stück).

### Geändert
- Bisherige allgemeine Vorlagen angepasst und mit Bild versehen: **TLF 2000** (vorher „TLF“, 3000 l Wasser), **DLAK 23-12** (vorher „DLK“), **ELW 1** (vorher „ELW“).
- Alle Bilder dieser Fahrzeuge sind nach Fahrzeugtyp gezeichnet, nicht nach Fotos.

## [0.5.1] – 2026-12-26 (Testing/Entwicklung)

### Geändert
- GW-L 2: Geräteraum mit einem Rollladen hinter dem Fahrerhaus, dahinter Pritsche mit Plane und Spriegel.
- MTF: kompakterer Kleinbus, Fenster und Außenspiegel korrigiert, Bildhöhe angepasst.

## [0.5.0] – 2026-12-26 (Testing/Entwicklung)

### Hinzugefügt
- Fahrzeuge der Löschgruppe Eichen als Vorlagen mit gezeichneten Seitenansichten: **LF 20**, **LF 20 KatS** (1.000 l Wasser, 6 × 20 l Schaum, Faltbehälter 5.000 l, Schlauchkassetten), **MTF**.
- GW-L 2 mit eigenem Bild (Pritsche mit Plane und Spriegel).
- Neue Material-Vorlagen: Löschwassertank 1.000 l, Schaummittel 6 × 20 l, Faltbehälter 5.000 l, Schlauchkassetten 5 × 3 B-Schläuche.
- Die Bilder von LF 20, LF 20 KatS, MTF und GW-L 2 sind nach Fahrzeugtyp gezeichnet, nicht nach Fotos.

## [0.4.4] – 2026-12-26 (Testing/Entwicklung)

### Geändert
- TLF-3000-Bild: Rollläden nach dem Original angeordnet (hinten schmal, dann mittel, vorn groß, dahinter ein schmaler Pfeiler am Fahrerhaus).

## [0.4.3] – 2026-12-26 (Testing/Entwicklung)

### Geändert
- TLF-3000-Bild: flacher Blaulichtbalken mit vier Fernscheinwerfern, Rollläden weiter vorn, keine Leiter an der Seite, Räder tiefer im Radhaus.

## [0.4.2] – 2026-12-26 (Testing/Entwicklung)

### Geändert
- TLF-3000-Bild kompakter und höher gezeichnet (kürzerer Aufbau, größeres Fahrerhaus), Seitenverhältnis 1200:625.

## [0.4.1] – 2026-12-26 (Testing/Entwicklung)

### Geändert
- TLF 3000 hat ein eigenes Fahrzeugbild (Seitenansicht im Stil der anderen Fahrzeuge, rot mit gelben Streifen, Dachkasten, Blaulicht, Rollläden), gezeichnet nach Fotos des TLF.

## [0.4.0] – 2026-12-26 (Testing/Entwicklung)

### Hinzugefügt
- Anleitung „Planspiel erstellen – Schnellstart“ und „Eigene Fahrzeuge, Material und Symbole“ (unter Hilfe, auf der Startseite verlinkt).
- Ordner für eigene Bilder: Dateien in `/var/lib/planspiel/eigene-bilder/` werden unter `/eigene-bilder/<datei>` ausgeliefert und können im Formular als Bildadresse eingetragen werden. Der Ordner ist Teil von `planspiel-backup`.
- Hinweis zu eigenen Bildern im Bildformular der Übungselemente.

### Geändert
- Bildadresse im Formular akzeptiert auch relative Pfade (Eingabefeld ohne Browser-URL-Prüfung).
- Titel der Anleitung: „Anleitung für das Planspiel“.

## [0.3.0] – 2026-12-23 (Testing/Entwicklung)

### Geändert
- Neues Design im Feuer-Look wie DIVERA Gateway und BMA-Simulator: dunkle Kopfzeile mit orangem Rand, warmer Seitenhintergrund, dunkle Schaltflächen, Links in Glutfarbe.
- Feste Fußzeile mit Flammen und Atemschutz-Figur (auf den Seiten mit Kopf- und Fußzeile, nicht in der Übungsansicht mit der Karte). Auf dem Handy werden weniger Links gezeigt.
- Neues Logo „PS" (Feuerhintergrund mit durchscheinendem Feuerwehrmann) in der Kopfzeile, als Favicon und als Apple-Touch-Icon.

## [0.2.5] – 2026-12-23 (Testing/Entwicklung)

### Behoben
- Update-Einzeiler: `planspiel-update` wird mit absolutem Pfad aufgerufen (`pct exec` hat `/usr/local/bin` nicht im PATH, Fehler „Failed to exec planspiel-update“).

## [0.2.4] – 2026-12-23 (Testing/Entwicklung)

### Hinzugefügt
- Fahrzeug **TLF 3000** (Trupp: Maschinist + Trupp) mit Löschwassertank 3.000 l, Schaummitteltank 120 l und Faltbehälter Waldbrand 10.000 l.
- Fahrzeug **GW-L2** (Staffel: Gruppenführer, Maschinist, 2 Trupps) mit Plane/Spriegel, 2.000 m B-Schlauch und Tragkraftspritze TS Ultrapower 4.
- Neue Material-Vorlagen für Wasser, Schaum, Faltbehälter, B-Schlauch und TS (rein beschreibend, die Simulation rechnet keine Mengen).

### Behoben
- Besatzung und Material der Feuerwehr-Fahrzeuge (auch HLF) wurden in der Standard-Sammlung „Planspiel Feuerwehr“ nicht auf die Sammlungs-Elemente verknüpft.

## [0.2.3] – 2026-12-23 (Testing/Entwicklung)

### Behoben
- Dateirechte: Das Frontend war für nginx nicht lesbar (500, Umleitungsschleife), weil das Setup unter einer strengen Umask lief. Setup und Build setzen jetzt Umask 022 und die nötigen Rechte; `.env` bleibt 600.

## [0.2.2] – 2026-12-23 (Testing/Entwicklung)

### Behoben
- Authelia wird als Programmdatei aus dem Release-Archiv installiert (die zuvor verwendete .deb-Adresse existiert nicht).

## [0.2.1] – 2026-12-23 (Testing/Entwicklung)

### Behoben
- Installer: npm wird aus der Registry nachinstalliert, wenn das Node.js-Paket keins enthält; PATH ist in allen Scripts gesetzt (`pct exec` hat nur eine minimale Umgebung).
- Container wird mit `nesting=1` angelegt (von Proxmox für Debian 12 empfohlen, nötig für die systemd-Härtung der Dienste).

## [0.2.0] – 2026-12-23 (Testing/Entwicklung)

### Geändert
- Installation ohne Docker: Node.js, PostgreSQL 18, nginx und Authelia laufen direkt im LXC als systemd-Dienste; `docker-compose.prod.yml` entfällt.
- Neuer Befehl `planspiel-build` (Bauen, nginx, Neustart); `planspiel-update` und `planspiel-backup` angepasst.
- Installer und Update-Script geben bei unvollständiger Installation einen Wiederaufnahme-Befehl aus.

## [0.1.1] – 2026-12-23 (Testing/Entwicklung)

### Geändert
- Eigenständiges Auftreten als „Planspiel“: Name in Kopf-/Fußzeile, Seitentitel, Startseite und Standard-Sammlungen; Feedback-Link führt zu den GitHub-Issues statt zur Upstream-Adresse.
- Startseite nennt Herkunft (FüSim Digital/HPI, FüSim MANV/BBK) und Lizenz; Partnerlogos des Ursprungsprojekts entfernt.

## [0.1.0] – 2026-12-23 (Testing/Entwicklung)

### Hinzugefügt
- Fahrzeuge LF, TLF, DLK, RW, ELW, GW-G mit Besatzung und Material.
- Materialvorlagen Pressluftatmer, hydraulisches Rettungsgerät, Gefahrgut-Messtechnik.
- Einsatzszenarien als Zustandsautomaten: Zimmerbrand mit vermisster Person, Verkehrsunfall mit technischer Rettung, Gefahrgut-/ABC-Einsatz.
- Proxmox-Einzeiler-Installer (`proxmox/install.sh`) und Update-Einzeiler (`proxmox/update.sh`) mit Auswahldialogen, Docker-Stack inkl. Login (Authelia), Update- und Backup-Befehl.
- Lizenz-/Quellcode-Hinweis (AGPL-3.0) und Platzhalter für Impressum/Datenschutz unter `proxmox/about`.
- Tests für die Feuerwehr-Vorlagen und GitHub-Workflow `planspiel-test.yml`.

### Bekannt
- Es werden Platzhalter-Grafiken verwendet; eigene Fahrzeug- und Szenario-Bilder fehlen noch.
- Nur als Testversion gekennzeichnet, Nutzung auf eigene Gefahr.
