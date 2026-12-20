# Trashonaut 2.5.0

Im Startflug zeigt die Anzeige den Winkel zur Flugbahn. Bei zu hoher Nase rechts dosiert absenken, bei zu tiefer Nase links anheben. Im Sinkflug Tempo aufbauen und zum Abfangen etwa +8° anstreben. Die Strömung baut sich nach einem Abriss über 0,4 Sekunden wieder auf.

Ein deutsches Offline-Spiel für Android im Querformat. Ein Waschbär, eine Restmülltonne und ein Werkstattbudget in Pfand. Die Teststrecke führt über 80 feste Module bis 8 km. Bei 5 km wird der Zugang zum späteren Käsemond gespeichert. Flug und Fahrt zählen gemeinsam.

## Installation

Die APK liegt unter [GitHub Releases](https://github.com/sschermer/Trashonaut/releases). 2.5.0 (Versionscode 21) verwendet unverändert das permanente Zertifikat der Betas 1 bis 4. Das bisherige Spielstandformat bleibt erhalten. **Die Versionen 1.0 und 1.1 verwenden ein anderes Zertifikat.** Android blockiert das direkte Update. Eine Deinstallation oder das Löschen der App-Daten vernichtet den lokalen Spielstand. Bestehende 1.x-Installationen mit Spielfortschritt bitte behalten.

Im Hauptmenü vom oberen Rand nach unten ziehen. Die App fragt öffentliche GitHub-Releases inklusive Vorabversionen ab. Nach Bestätigung lädt sie die APK, prüft Paket, Versionsname, höheren Versionscode und identische Signatur. Android fragt vor der Installation nach. Die Freigabe zur Installation aus dieser Quelle ist nur dafür erforderlich. Das Spiel selbst kommt ohne Netzwerk aus.

## Flugschule

- Am Gummiband halten und loslassen. Die Spannung pendelt alle 2,2 Sekunden; die Startgeschwindigkeit folgt in 1-%-Schritten der Position des Zeigers von null bis zur maximalen Geschwindigkeit.
- Links am Boden bremsen, in der Luft rückwärts drehen. Rechts am Boden spannen und zum Springen loslassen, im Flug vorwärts drehen und vorspannen. Beide Pedale bremsen die Drehung. Ohne Bodenkontakt löst das Loslassen keinen Sprung aus. Volle Federspannung nach rund 0,22 s. Die Feder gibt einen vertikalen Impuls unabhängig vom Fahrtempo, ohne horizontalen Geschwindigkeitsabzug.
- Die Räder möglichst parallel zum Hang aufsetzen. Die Anzeige nennt den Winkel zum Untergrund. Eine Präzisionslandung bis 8 Grad ist unabhängig von der Aufprallhärte perfekt und gibt bei neuer Weite Schub, gelandete Saltos zusätzlich Pfand. Ab 90 Grad hilft nur der automatische Einweg-Airbag. Jeder Fund hat dafür eine Chance von 2 Prozent.
- Funde werden rechts außerhalb des aktuellen Bildausschnitts erzeugt. Gold umrandete Funde unten antippen. Der Löscher schiebt in Blickrichtung, Rohrfrei katapultiert nach oben. Der Schirm ist automatisch fünf Sekunden aktiv; Flummi erzwingt beim nächsten Kontakt einen Rückprall. Der vierte Platz verfällt nach fünf Sekunden oder rückt in eine freie Lücke. Türkise Funde wirken automatisch.
- Bei Stillstand bleiben drei Sekunden, um wieder in Bewegung zu kommen. Ein Federabsprung ist auch bei Tempo null möglich; senkrechte Sprünge auf der Stelle setzen den Countdown nicht zurück. Es zählt die größte erreichte Weite. Rückwärtsrollen und mehrfaches Befahren bringen keine doppelten Meter.
- In der Werkstatt sind gekaufte Stufen mit Plus und Minus frei einstellbar. Unter Extras lässt sich das Drehtempo anpassen und die Speicherung von Aufprallenergie kaufen. Unter Items gibt es sieben getrennte Ausbaureihen. Der Airbag ist nicht käuflich.

## Startflug

In der Werkstatt unter Flug gibt es sechs Tragflächen und sieben Flugantriebe. Der erste Flügelkauf schaltet den Antriebszweig dauerhaft frei. Die montierten Stufen sind unabhängig wählbar; ohne montierte Flügel bleibt der Antrieb abgeschaltet. Beide Teile sind beim Abschuss bereits befestigt und belegen keine Fundstückplätze. Masse beeinflusst die Startenergie, Flügel liefern geschwindigkeits- und anstellwinkelabhängigen Auftrieb. Die Gleitklasse ist ein nominaler Arcade-Parameter, kein exaktes reales Gleitverhältnis. Vögel bremsen das Sinken, Motoren drücken in Blickrichtung. Alle Antriebe haben eine begrenzte Laufzeit; bei hoher Geschwindigkeit fällt die Schubkraft. Nach dem ersten Kontakt mit dem Gelände fällt die Ausrüstung ab, auch wenn der Airbag rettet. Beim nächsten Abschuss wird sie wieder montiert. Bei sehr hoher Geschwindigkeit nach der ersten Landung steigt der Widerstand; der prozentuale Bonus für perfekte Landungen nimmt mit dem Tempo ab. Dadurch werden extreme Dauerfahrten erschwert.

## Fortschritt und Einnahmen

Die Verbesserungen von Abschuss, Rädern, Feder, Luftwiderstand und Dämpfung wirken stärker und greifen in der Physik ineinander. Die Reifen verbessern auch die Bremskraft. Die optische Entwicklungsstufe richtet sich nach allen gekauften Stufen; die goldene Tonne erfordert Vollausbau.

Die gefahrene Strecke bringt abschnittsweise mehr Pfand pro Meter. Einmalige Meilensteine beginnen bei 100 m; ab 10.000 m folgen sie alle 5.000 m. Die Auswertung trennt Strecke, Meilensteine und sonstige Prämien. Bei der Übernahme eines Spielstands gelten Meilensteine bis zum bisherigen Rekord als erreicht; es gibt dafür keine nachträgliche Auszahlung.

## Spielstand

Das Spiel lädt lokale WebView-Daten am unveränderten Ursprung https://appassets.androidplatform.net. Es legt einmalig trashonaut.v2.4 an und lässt trashonaut.v1 und trashonaut.v2 unverändert. Ein vorhandener neuerer Stand hat Vorrang. Alte Daten können nur bei Zugriff auf dasselbe App-Datenverzeichnis übernommen werden. Die Datenmigration allein überwindet keinen Wechsel des Signaturschlüssels.

1.x-Rekorde und namentlich zugeordnete alte Fund- und Ereigniszähler stehen im Archiv. Die neuen Rekorde starten bei null. Pfand, Fahrten, Gesamtstrecke, Welten, Einstellungen, Abzeichen und alle acht Baugruppen bleiben erhalten. Der Deckel senkt den Luftwiderstand im Sinkflug, der Antrieb hilft bei guten Landungen, der Speicher verbessert die Sprungkraft. Ab früherer Federstufe 7 wird Känguru mit TÜV zusätzlich freigeschaltet und bei zuvor montierter Stufe 7 oder höher aktiviert. Die bisherigen Beta-Stände übernehmen ihre 2.0-Wertung, Extras, Itemstufen, Audio-Schalter und Abzeichen. Die bisherige Summe guter Landungen bleibt getrennt vom neuen Einzelrundenrekord.

## Bauen und prüfen

Linux mit JDK 17, zip, Android SDK Platform 35 und Build Tools 35.0.0. ANDROID_HOME auf das SDK setzen. Mit UNSIGNED_ONLY=1 bash build.sh lokal kompilieren. Für signierte Ausgaben erwartet build.sh KEYSTORE und KEY_PASS und prüft das Beta-Zertifikat. Es erzeugt keinen Ersatzschlüssel. Keine Zugangsdaten einchecken.

Die Node-Tests in tests/ prüfen Abschuss, Physik, Migration und 1.200 Vergleichsfahrten. Die Strategien sind reproduzierbare Testeingaben. Die Zeitgrenze der Simulation dient nur der Fehlererkennung. Die Android-App hat keine Rundengrenze. tests/interface.py und tests/package.py benötigen Playwright und Chromium, optional über CHROME. tests/android_smoke.py benötigt einen Android-Emulator mit adb. GitHub Actions prüft die signierte Fassung und veröffentlicht das Prerelease erst nach den Tests.

Lilita One von Juan Montoreano. Schrift und SIL Open Font License liegen unter assets/Lilita.ttf und assets/OFL.txt.

## 2.1.6
R12: Gemeinsame Abschuss- und Fahrdarstellung. R13: Weltfeste Bodenstrukturen.

### R23–R25
Pedalhinweise stehen in der Flugschule. Rettungszeit nach Stillstand: drei Sekunden. Bei exakt 100 % Abschussstärke beträgt die Startgeschwindigkeit 105 % des regulären Maximums.

### R26–R29
Sichtbare Spuren beim perfekten Landeschub. Feuerlöscher folgt in der Luft der Tonnendrehung, am Boden dem Hang. Werkstatt zeigt aktive, gekaufte und nächste Stufe. Tempo zentral halbtransparent.

Tempoanzeige: Betrag der Horizontalgeschwindigkeit × 1,8; rein visueller Skalierungsfaktor 0,5 gegenüber km/h. Historische Rekorde können noch alte Werte enthalten.

## Schrottplatz-Technik

In der Werkstatt unten links öffnen. Die beste Weite zählt einschließlich Flug und Fahrt. Bereits erreichte Marken werden übernommen.

| Ab | Technologie | Maximale Wirkung | Preise je Stufe in Pfand |
|---|---|---|---|
| 500 m | Schwiegermutter-Federung | 25 % weniger Geschwindigkeitsverlust bei unsauberen Landungen, 15 % weniger Federsprung-Impuls | 750 / 2000 / 5250 / 12000 / 28000 |
| 1000 m | TÜV-Verweigerer | 8° mehr Spielraum für gute Landungen | 2250 / 5000 / 10500 / 22500 |
| 2000 m | Pfandflaschen-Turbolader | 20 % mehr Schub für Löscher, Rakete und Drucksack | 6500 / 13000 / 23000 / 40000 / 70000 |
| 3000 m | Rennsport-Mülltonne | 20 % weniger Rollwiderstand | 11000 / 21000 / 36000 / 58000 |

Beim Kauf wird ein freier passender Platz belegt. Bei voller Belegung die Technologie auswählen und den gewünschten Platz antippen. Erneutes Antippen legt sie ab. Die Stufe lässt sich jederzeit kostenlos reduzieren und wieder erhöhen.

Goldene Fundstücke zum Antippen sind jetzt auch die Pfandflaschenrakete und der druckbetankte Müllsack. Oma Ernas Matratze, TÜV-Plakette und Schmierseife wirken automatisch. Der Airbag bleibt die Rettung bei Kopflandung.
