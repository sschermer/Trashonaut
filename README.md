# Trashonaut

Ein deutsches Offline-Spiel für Android im Querformat. Ein Waschbär, eine Restmülltonne und ein Werkstattbudget in Pfand. Die zehn Streckenabschnitte führen aus der Vorstadt bis in die Parallelwelt. Danach läuft die Rekordjagd weiter.

## Spielen

- **Abflug** bringt dich zum Katapult. Halte den Bildschirm gedrückt, um das Gummiband zu spannen. Lass im grünen Feld los, wenn der Waschbär nervös wird. Verpasst? Einfach weiter halten. Die Anzeige pendelt zurück und gibt dir beliebig viele Versuche.
- **Loslassen** schießt die Tonne ab. Auch kurzes Tippen reicht für die volle Basisweite. Nach dem Abschuss kannst du die Tonne alleine fahren lassen. Die Zurück-Taste verlässt den Startplatz ohne Wertung.
- **Halten im Sinkflug** öffnet den Deckel. Beim Steigen ist ein geschlossener Deckel günstiger.
- **Am Boden halten** spannt die Federung. Kurz vor einer Kuppe loslassen, solange die Straße noch bergauf geht.
- **Doppeltippen** zündet den Antrieb, sobald das Blitzsymbol voll ist. Ein Start dicht über dem Boden bringt etwas mehr Reichweite.
- **Pause** funktioniert über die Schaltfläche oben rechts oder die Android-Zurück-Taste. Eine vorzeitig beendete Fahrt erhält nur die bisher verdienten Strecken-, Abzeichen- und Landungspunkte.
- Unter **Werkstatt** eine von acht Baugruppen wählen. Ein Kauf montiert die neue Stufe direkt. Schon bezahlte Stufen lassen sich mit Minus und Plus kostenlos wechseln.
- Unter **Album** stehen die 18 Fundstücke, 8 Sonderfälle, 12 Abzeichen und die Statistik. Die Parallelwelt beginnt bei 5.900 Metern.

## Reichweite

Der Vorrat der Tonne wird in Metern gerechnet. Der Startwert beträgt 265 m. Rollen, Absprung, Flug und Landung bestimmen die Bahn. Gutes Timing macht zusätzliche Strecke verfügbar. Das Ergebnisfenster zeigt die Basisweite, den Gummibandbonus, die Fahrtechnik und die direkten Zufallsboni getrennt.

Die Spannung erreicht nach 1,1 Sekunden ihren höchsten Wert. Ab 25, 50, 70 und 86 % Spannung bekommst du jeweils 1, 2, 3 oder 4 % der Basisweite dazu. Das grüne Feld ist pro Durchlauf rund 0,31 Sekunden lang aktiv. Ein perfekter Start bringt bei der Grundausstattung 10,6 Meter zusätzlich. Die Auswertung rundet die einzelnen Beiträge auf ganze Meter. Der Bonus verschiebt das Ausrollen nach hinten, ohne die Flugbahn am Anfang zu ändern. Auf der zusätzlichen Strecke sind weitere Funde und Landungen möglich.

Alle 80 Werkstattkäufe erhöhen die Basisweite. Die erste Stufe einer Baugruppe bringt 49 bis 54 m, die letzte 94 bis 99 m. Jede Baugruppe verändert außerdem mindestens einen Fahrparameter. Der direkte Zuschlag aller Zufallsfunde und Ereignisse zusammen ist auf 5 % der Basisweite begrenzt. Ein einzelner Fund bringt direkt höchstens 0,7 %. Effekte wie Auftrieb können indirekt andere Flugbahnen und spätere Funde ermöglichen. Der Fahrtechnikbonus ist auf 24 % begrenzt.

## Technik

Das Spiel läuft in der Android-System-WebView. Die APK enthält die Originalzeichnungen als Canvas-Pfade, die Spielsimulation, den lokalen Synthesizer für Musik und Effekte, Schrift und Symbol. Sie fordert keine Berechtigungen an und hat weder Werbung noch Kaufdienste. Ein aktueller Android-System-WebView ist erforderlich. Das Manifest erlaubt Android 8 (API 26) und neuer. Ältere System-WebViews beherrschen unter Umständen die benötigte JavaScript-Syntax nicht.

Der Spielstand liegt lokal in WebView-Speicherdaten. Nach dem Abschluss einer Runde, einem Umbau oder einer Änderung der Einstellungen wird er gespeichert. Eine laufende Fahrt wird bei Fokusverlust pausiert, beim Beenden des Prozesses aber verworfen. Eine Deinstallation oder das Löschen der App-Daten entfernt den Spielstand.

## Selbst bauen

Linux mit JDK 17 oder 21, zip, OpenSSL, Android SDK Platform 35 und Build Tools 35.0.0. Keine Gradle-Abhängigkeiten. Im Projektverzeichnis ausführen.

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
./build.sh
```

Alternativ kann die Variable `ECJ` auf die Eclipse-Compiler-JAR verweisen. Die Ausgabe liegt in `build/Trashonaut-1.1.0.apk`. Das Skript prüft Signatur und Ausrichtung. Ohne vorhandenen Schlüssel erstellt es einen privaten Signaturschlüssel in `$HOME/.android/trashonaut.p12` mit separater Passwortdatei. Beide Dateien sicher aufbewahren und niemals ins Repository aufnehmen. Für einen vorhandenen Schlüssel die Variablen `KEYSTORE` und `KEY_PASS` verwenden. Eine selbst gebaute APK mit anderem Schlüssel kann eine vorhandene Installation nicht aktualisieren. Für Updates Versionscode und Versionsname im Manifest sowie den Ausgabepfad im Skript anpassen.

## Tests

```bash
node tests/launch.js
node tests/physics.js
node tests/upgrades.js
python tests/interface.py
python tests/package.py
```

Der Starttest vergleicht in 1.000 simulierten Fahrten fünf Startwertungen, fünf Ausbaustände, zwei Steuerungsarten und 20 Zufallsfolgen. Die Simulationen laufen mit Node.js 18 oder neuer. Der Physiktest prüft Reichweite, Grenzen, Fortschritt, die Kosten der ersten Stufe und paarweise den Einfluss ausgelassener Items. Die aktive Vergleichsstrategie gleitet im Sinkflug und nutzt verfügbaren Schub. Sie dient als reproduzierbarer Vergleich und simuliert keinen typischen Spieler.

Der Ausbautest vergleicht alle 80 Käufe auf einem festen Ausbaupfad. Für jede Stufe und Steuerungsart werden dieselben sechs Zufallsfolgen vor und nach dem Kauf verwendet. Bei der ersten Messung erhöhten alle Stufen im Mittel die Weite. Ohne Eingaben lag der mittlere Gewinn je nach Stufe zwischen 48,7 und 109,8 Metern, mit automatisiertem Gleiten und Schub zwischen 54,6 und 145,6 Metern. Das sind keine garantierten Mindestwerte.

Die Oberfläche wird mit Python, Playwright und Chromium auf drei Bildschirmbreiten geprüft. Die Umgebungsvariable `CHROME` kann auf eine lokale Chromium-Installation zeigen. Der Pakettest benötigt zuvor eine gebaute APK. Er vergleicht die Dateien in der APK mit dem Arbeitsverzeichnis und führt sie in einem mobilen Chromium-Testfenster unter der lokalen App-Adresse aus. Er prüft das Halten über mehrere Ausschläge, den Abschuss durch Loslassen, eine komplette Fahrt und das Laden des gespeicherten Fortschritts. Der GitHub-Build installiert die Test-APK zusätzlich auf einem frischen Android-13-Emulator. `tests/android_smoke.py` bedient das Spiel mit adb und erkennt Hauptmenü, Katapult, Flug und Auswertung anhand der Bildschirmfarben. Die Test-APK erhält bei jedem Build einen temporären Schlüssel und eignet sich deshalb nicht als Update für eine vorhandene Installation.

Das Skript `tests/icon.py` rendert das Symbol aus der Figur des Spiels neu.

## Schrift

Lilita One von Juan Montoreano. Die unveränderte Schrift und ihre SIL Open Font License liegen unter `assets/Lilita.ttf` und `assets/OFL.txt`.
