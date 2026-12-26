# Eigene Fahrzeuge, Material und Symbole

Alle Bausteine eines Planspiels lassen sich direkt auf der Webseite anlegen und werden dauerhaft in der Datenbank gespeichert. Du musst dafür nichts auf dem Server ändern.

## Wo lege ich eigene Vorlagen an?

Alles läuft über **Sammlungen**. Eine Sammlung ist eine Kiste mit Übungselementen.

1. Im Menü auf **Übungselemente** klicken.
2. **Neue Sammlung erstellen** wählen, einen Namen vergeben (zum Beispiel *Löschgruppe Eichen*) und die Organisation wählen.
3. Die Sammlung öffnen und auf den Reiter **Übungselemente** wechseln.
4. Je Elementtyp gibt es einen eigenen Abschnitt mit einer Schaltfläche zum Erstellen:
    - **Fahrzeug erstellen**
    - **Material erstellen**
    - **Personal erstellen**
    - **Kartenbild erstellen** (Bild auf der Karte, zum Beispiel ein brennendes Haus)
5. Formular ausfüllen und speichern.
6. Oben erscheint der Hinweis, dass die Sammlung unveröffentlichte Änderungen enthält. Mit **Als neue Version speichern** werden die Änderungen für Übungen nutzbar.

> [!NOTE]
> **Nicht** auf *Sammlung veröffentlichen* klicken, wenn die Sammlung nur für euch gedacht ist. Veröffentlichen macht sie für alle Nutzer sichtbar und lässt sich nicht zurücknehmen. Für den eigenen Gebrauch reicht **Als neue Version speichern**.

## Ein eigenes Fahrzeug anlegen

Reihenfolge: **erst Material und Personal, dann das Fahrzeug**, denn das Fahrzeug verweist darauf.

### 1. Material anlegen

Mit **Material erstellen** ein Material mit **Name** (zum Beispiel *Löschwassertank 3.000 l*) und **Bild** anlegen. Die Felder zur Patientenbehandlung bleiben bei Feuerwehrmaterial auf 0.

### 2. Personal anlegen

Mit **Personal erstellen** eine Vorlage mit **Name** (zum Beispiel *Gruppenführer*) und **Bild**. Mehrere Personen können als Trupp oder Staffel in einer Vorlage stehen. Die Vorlagen **Maschinist**, **Trupp**, **Gruppenführer** und weitere Führungsrollen sind in **Planspiel Feuerwehr** schon vorhanden und können in eigenen Fahrzeugen verwendet werden (die Sammlung dafür unter *Verwendete Sammlungen* hinzufügen).

### 3. Fahrzeug anlegen

Mit **Fahrzeug erstellen** öffnet sich das Formular:

| Feld | Bedeutung |
| --- | --- |
| **Typ** | Kurzbezeichnung, zum Beispiel *TLF 3000* |
| **Standardname von neuen Fahrzeugen** | Name auf der Karte. Das `#` wird automatisch hochgezählt: *TLF 3000 #* wird zu *TLF 3000 1*, *TLF 3000 2* usw. |
| **Bild** | Bildadresse und Bildhöhe (siehe unten) |
| **Patientenkapazität** | Bei Feuerwehrfahrzeugen 0, beim Rettungsdienst die Zahl der Liegeplätze |
| **Ladezeit pro Patient** | Bei Feuerwehrfahrzeugen 0 |
| **Materialien** | Material aus den Sammlungen zuweisen |
| **Personal** | Besatzung aus den Sammlungen zuweisen |

Beispiel **TLF 3000**: Typ *TLF 3000*, Name *TLF 3000 #*, Personal *Maschinist* und *Trupp*, Material *Löschwassertank 3.000 l*, *Schaummitteltank 120 l*, *Faltbehälter Waldbrand 10.000 l*.

## Das Fahrzeug im Planspiel verwenden

1. Übung im Editor öffnen.
2. Oben auf **Übungselemente verwalten** klicken.
3. Die eigene Sammlung unter *Bestehende Sammlung auswählen* hinzufügen.
4. Das Fahrzeug steht jetzt im Editor zur Verfügung und kann auf die Karte gesetzt werden.

> [!TIP]
> Wenn du Änderungen an einem Fahrzeug machst, speichere die Sammlung wieder mit **Als neue Version speichern** und aktualisiere die Sammlung in der Übung.

## Bilder für Fahrzeuge und Symbole

Das Formular erwartet eine **Bildadresse**. Es gibt drei Wege:

### Weg 1: Eigener Bilderordner auf dem Server (empfohlen)

Auf dem Planspiel-Server gibt es einen Ordner, aus dem Bilder direkt ausgeliefert werden:

```
/var/lib/planspiel/eigene-bilder/
```

1. Bilddatei in diesen Ordner kopieren, zum Beispiel `tlf3000.png`. Ohne Leer- und Sonderzeichen im Dateinamen, am besten Kleinbuchstaben.
2. Im Formular als Bildadresse eintragen: `/eigene-bilder/tlf3000.png`

Der Ordner wird bei jeder Sicherung mitgesichert und bei Updates nicht angefasst. Eine Datei kommt zum Beispiel so in den Container (auf dem Proxmox-Host, Container 106):

```
pct push 106 tlf3000.png /var/lib/planspiel/eigene-bilder/tlf3000.png
```

### Weg 2: Bild von einer anderen Webseite

Die komplette Adresse eintragen, zum Beispiel `https://example.com/tlf.png`. Das funktioniert nur, solange die fremde Seite das Bild bereitstellt, und bei geschlossenen Netzen nicht.

### Weg 3: Mitgelieferte Bilder

Diese Bilder sind schon im Planspiel und können direkt eingetragen werden:

| Bild | Adresse |
| --- | --- |
| Feuerwehrfahrzeug (Platzhalter) | `/assets/hlf-vehicle.png` |
| Material | `/assets/big-material.svg` |
| KTW, RTW, NEF, NAW | `/assets/ktw-vehicle.png`, `/assets/rtw-vehicle.png`, `/assets/nef-vehicle.png`, `/assets/naw-vehicle.png` |
| Hubschrauber | `/assets/rth-vehicle.svg` |
| GW-San | `/assets/gwSan-vehicle.png` |

### Tipps zu Bildern

- **Format:** PNG oder SVG mit transparentem Hintergrund, Fahrzeuge von der Seite gesehen.
- **Bildhöhe:** 120 ist eine gute Größe für Fahrzeuge, etwa 35 für Material.
- **Urheberrecht:** Nur Bilder verwenden, die du nutzen darfst.

## Kartenbilder (Symbole)

Kartenbilder sind Bilder, die du auf die Karte setzt, etwa ein brennendes Haus, eine Absperrung oder eine Gefahrenstelle. Sie werden mit **Kartenbild erstellen** in einer Sammlung angelegt, aber mit nur **Name** und **Bild**. Ob das Bild über die Bildadresse oder den eigenen Bilderordner kommt, ist gleich.

## Gespeichert und gesichert

Alles, was du über die Webseite anlegst, steht in der Datenbank. Der Befehl `planspiel-backup` im Container sichert Datenbank, Login-Daten und den Ordner `eigene-bilder`.

> [!NOTE]
> Die Standard-Sammlungen **Planspiel Übungselemente** und **Planspiel Feuerwehr** werden bei jedem Neustart des Servers auf den Auslieferungsstand zurückgesetzt. Eigene Änderungen daran gehen dabei verloren. Lege deshalb **immer eine eigene Sammlung** an, wenn du etwas ändern oder ergänzen möchtest.
