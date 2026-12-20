# Trashonaut bis 3.0

- 2.3.0 stabil. 2.3.1 Luftrotation stoppt beim Loslassen, drei Sekunden für Rettungsitems nach Stillstand. Fehlstart bleibt bei einer Sekunde.
- 2.4 Schrottplatz, feste Module und interner Streckentest. Streckenfreigabe durch Steffen vor 2.5.
- 2.5 Schrottplatz-Technik, Spezialitems und Herausforderungen.
- 2.6 Käsemond mit eigener Streckenabnahme.
- 2.7 Balance und Spieltests. 2.8 optionale Geisterfahrt, Abzeichen und Kosmetik.
- 2.9 Abschlussprüfung ohne Editor. 3.0 erst nach eigener Freigabe. Kreativmodus bleibt offen.

## 2.4.0 · Schrottplatz zur Streckenabnahme

80 feste Module über 8 km, davon 3 km Meisterstrecke. Portal bei 5 km, Flug und Fahrt zählen zusammen. Der Zugang wird gespeichert. Die Mondstrecke kommt nach der Abnahme. 8 km sind ein Entwurfswert. Für die Balance echte Fahrten mit verschiedenen Ausbaustufen sammeln.

Interne Testfassung mit verschlüsseltem Editor. JSON-Schema 1 enthält geordnete Module mit Formversion, Länge, Wölbung, Anstieg, Scheitel, Belag, Deko, Ereignis und Item sowie Weltphysik und Ziele. Geometrie in Viertelmeterschritten, glatte Modulgrenzen. Fahrbericht mit Konfiguration, Verlauf und Aufprallwerten. Testfahrten haben eine eigene Strecke und buchen keine Erfolge. Zur Übernahme die exportierte Welt unverändert durch Track.compile prüfen und als Standarddaten übernehmen.

Vor regulärer Veröffentlichung lab.js, Script-Einbindung, Blob-Freigabe, Testzugang und TrackFiles samt Java-Registrierung entfernen und APK-Inhalt prüfen.

## 2.5.0 · Schrottplatz abgenommen

- Geometrie und Modulreihenfolge aus 2.4.0 beibehalten. Die Prüfsumme der Streckendatei ist im Test festgehalten.
- Vier Technikzweige mit 18 einstellbaren Stufen. Zwei Flug- und zwei Fahrwerkstechnologien konkurrieren um die beiden Fachplätze und einen Universalplatz.
- Fünf neue Fundstücke und bisheriger Airbag. Bestehende Funde und Ausrüstung behalten ihre IDs. Die neuen Käufe verwenden das vorhandene Pfand.
- Preise sind erste Spieltestwerte. Bei der Abnahme Fahrten pro Kauf und Pfand pro Minute prüfen.
- Als Nächstes 2.6.0 mit Käsemond nach Freigabe. Herausforderungen folgen mit 2.8.
