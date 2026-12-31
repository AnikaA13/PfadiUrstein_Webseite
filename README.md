# Website der Pfadi Urstein Herisau

Der Code der Website [pfadiherisau.ch](https://pfadiherisau.ch).

## So ist die Website aufgebaut

- **Die Website** ist eine Angular-Anwendung (Ordner `src/`). Sie zeigt die Seiten an, die Besucher sehen.
- **Die Inhalte** kommen aus WordPress: Aktivitäten, Lager, News, Downloads, Leiterprofile, Shop und Fotos. Sie werden wie bisher im WordPress-Dashboard gepflegt.
- **Das Plugin** `urstein-public` (Ordner `wordpress/urstein-public/`) verbindet beides. Es liefert die Inhalte an die Website und nimmt Anmeldungen, Bestellungen und Kontaktnachrichten entgegen.

Feste Texte wie die Beschreibungen der Stufen, «Über uns» oder das Pfadiheim stehen direkt im Code.

## Dokumentation

| Dokument | Für wen |
| --- | --- |
| [docs/INHALTE.md](docs/INHALTE.md) | Leitende: Was pflege ich wo im WordPress-Dashboard? |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Webmaster: Website veröffentlichen und zurückschalten |
| [AGENTS.md](AGENTS.md) | Regeln für Gestaltung und Code (Englisch, auch für KI-Assistenten) |

## Lokal starten

Es braucht [Node.js](https://nodejs.org) in einer aktuellen LTS-Version.

```powershell
npm install
npm start
```

Danach läuft die Website unter `http://localhost:4200`. Änderungen am Code erscheinen sofort.

### Inhalte aus WordPress anzeigen

Ohne WordPress startet die Website, zeigt aber keine Aktivitäten, Lager oder Personen. Damit die Inhalte erscheinen, leitet man die Anfragen an ein WordPress mit dem Plugin weiter, zum Beispiel an den Testserver.

1. Die Datei `src/proxy.conf.json` anlegen:

   ```json
   {
     "/wp-json/**": { "target": "https://test.pfadiherisau.ch", "secure": true, "changeOrigin": true },
     "/wp-content/uploads/**": { "target": "https://test.pfadiherisau.ch", "secure": true, "changeOrigin": true }
   }
   ```

2. Die Website mit dieser Datei starten:

   ```powershell
   npx ng serve --proxy-config src/proxy.conf.json
   ```

Achtung: Anmeldungen, Bestellungen und Kontaktnachrichten landen dann wirklich auf diesem Server. Deshalb nie den Server von pfadiherisau.ch eintragen.

## Prüfen vor dem Veröffentlichen

```powershell
npm run build
```

Der Build muss ohne Fehler durchlaufen. Zwei Warnungen zur Dateigrösse sind bekannt (Startpaket und `nav-bar.component.css`). Automatische Tests gibt es noch keine. Deshalb neue Versionen zuerst auf dem Testserver ansehen, auf dem Handy und am Computer.

Wie eine Version auf den Server kommt, steht in [docs/DEPLOY.md](docs/DEPLOY.md).

## Ordner

| Ordner | Inhalt |
| --- | --- |
| `src/app/<seite>/` | Eine Seite pro Ordner: `home`, `aktivitaeten`, `schnuppern`, `ueber-uns` (mit Stufen und Leiterteam), `lager`, `bilder`, `downloads`, `shop`, `kontakt`, `elternkomitee` |
| `src/app/shared/ui/` | Bausteine für alle Seiten: Navigation, Seitenkopf, Bänder, Fusszeile, Bildergalerie |
| `src/app/shared/data/` | Abfragen an WordPress |
| `src/assets/Pictures/` | Fotos und Logos der Website |
| `src/styles.css` | Farben, Schriften und gemeinsame Klassen |
| `wordpress/urstein-public/` | Das WordPress-Plugin (PHP) |
| `wordpress/package.ps1` | Erstellt die zwei Zip-Dateien für den Server |

Innerhalb einer Seite liegen die Komponenten unter `feature/`, die Daten unter `data/`.

## Mitarbeiten

- Neue Komponenten und Services mit der Angular CLI erstellen: `npx ng generate component <name>`.
- Gestaltung mit Tailwind-Klassen. Die Regeln stehen in [AGENTS.md](AGENTS.md).
- Texte in Schweizer Rechtschreibung (ss statt ß). Besucher sehen die Namen der Stufen, nicht der Gruppen.
- Keine Passwörter, Zugangsdaten oder Porträts der Leitenden ins Repository. Die Porträts liegen in den WordPress-Profilen.
- Commit-Nachrichten auf Englisch, kurz und im Imperativ («Add header nav»).
