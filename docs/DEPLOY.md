# Website veröffentlichen

Diese Anleitung zeigt, wie die Website auf pfadiherisau.ch (oder auf den Testserver) kommt und wie man wieder zurückschaltet.

## So hängt es zusammen

- **WordPress bleibt.** Aktivitäten, Lager, Downloads, Leiterprofile, Shop und Fotos werden weiterhin im WordPress-Dashboard gepflegt.
- **Das Plugin «Pfadi Urstein – öffentliche Website»** liefert diese Inhalte an die neue Website und nimmt Anmeldungen, Bestellungen und Kontaktnachrichten entgegen.
- **Die neue Website** ist ein Ordner mit Dateien unter `wp-content/urstein/<version>/`.
- **Der Schalter** ist ein Feld im Customizer: **Design → Anpassen → Öffentliche Website → Angular-Version**. Steht dort eine Version, sehen Besucher die neue Website. Ist das Feld leer, sehen sie die alte.

Zugangsdaten (SFTP, Hosting, WordPress) gehören nicht in dieses Repository.

## Paket erstellen

Im Projektordner in PowerShell:

```powershell
npm run build
./wordpress/package.ps1 -Release r20270115-1
```

Die Version ist frei wählbar (Kleinbuchstaben, Ziffern, Bindestrich), darf aber nur einmal verwendet werden. Üblich ist `r` + Datum + Laufnummer.

Danach liegen im Ordner `dist/releases/<version>/` zwei Dateien:

| Datei | Inhalt |
| --- | --- |
| `website.zip` | Die Website. Enthält einen Ordner mit dem Namen der Version. |
| `urstein-public.zip` | Das Plugin. |

## Neue Version veröffentlichen

1. **Website hochladen.** Im Dateimanager des Hostings (Plesk) den Ordner `wp-content/urstein` öffnen, `website.zip` dort hochladen und entpacken. Danach muss es `wp-content/urstein/<version>/index.html` geben.
   Den Ordner `urstein` legt das Plugin beim Aktivieren an. Fehlt er, ist man im falschen `wp-content`.
   Mit SFTP geht es auch: den Inhalt von `dist/pfadi-urstein/browser/` nach `wp-content/urstein/<version>/` kopieren.
2. **Plugin aktualisieren**, falls sich Dateien in `wordpress/urstein-public/` geändert haben: **Plugins → Installieren → Plugin hochladen**, `urstein-public.zip` wählen und das bestehende Plugin ersetzen.
3. **Umschalten.** **Design → Anpassen → Öffentliche Website → Angular-Version**: die neue Version eintragen und **Veröffentlichen** klicken.
4. **Cache leeren.** **Einstellungen → WP Super Cache → Cache löschen**.
5. **Prüfen.** Die Website in einem privaten Browserfenster öffnen: Startseite, Aktivitäten, eine Stufe, Shop, Kontakt.

Alte Versionen auf dem Server lassen. So funktionieren bereits geöffnete Seiten weiter, und man kann zurückschalten.

### Die Seite erscheint ohne Gestaltung

Dann darf der Webserver die Dateien nicht lesen (Fehler 403). Im Dateimanager den Ordner der Version auswählen, **Berechtigungen ändern** wählen und das Lesen für Gruppe und Andere erlauben, auch für alle Dateien und Unterordner darin.

## Zurückschalten

Im Customizer bei **Angular-Version** die vorherige Version eintragen oder das Feld leeren (dann erscheint die alte Website). Veröffentlichen und den Cache leeren. Anmeldungen und Bestellungen bleiben erhalten.

## Erste Einrichtung auf einem Server

Diese Schritte braucht es nur einmal pro Server.

1. **Backup.** Im Hosting ein vollständiges Backup von Datenbank und Dateien erstellen.
2. **Plugin installieren.** **Plugins → Installieren → Plugin hochladen**, `urstein-public.zip` wählen, dann **Aktivieren**. Für Besucher ändert sich damit noch nichts.
3. **Einstellungen → Pfadi-Website** ausfüllen:
   - Teamadresse (Kontaktformular) und Postfach der Bekleidungsstelle
   - Postfach für Feedback zur Website (freiwillig, wird nicht angezeigt)
   - Passwort für die Fotos. Ohne Passwort bleibt die Seite «Bilder» geschlossen.
   - Auf **Test-E-Mail senden** klicken und prüfen, ob die E-Mail ankommt. Kommt eine Fehlermeldung, kann der Server keine E-Mails senden. Dann braucht es zuerst ein SMTP-Plugin oder die Hilfe des Hostings, sonst kommen Kontaktnachrichten und Bestellbestätigungen nicht an.
4. **Bestellungen → Artikelgrössen.** Pro Artikel die Grössen eintragen, mit Komma getrennt (zum Beispiel `140, 152, 164, S, M, L`). Ohne Eintrag kann man im Shop keine Grösse wählen.
5. **Gruppen prüfen.** Im Dashboard unter **Gruppen verwalten** hat jede Gruppe ein Häkchen. Es steht nur bei Gruppen, die Aktivitäten auf der Website veröffentlichen. Bei der Piostufe steht keines. Am gleichen Ort werden Farbe und Logo der Gruppen gepflegt.
6. **Leiterprofile.** Jede leitende Person öffnet ihr Profil und kreuzt unter **Öffentliches Profil** an, was auf der Website erscheinen darf (Vorname, Nachname, Pfadiname, Profilfoto, E-Mail dieses Kontos, Telefon, Beruf, Leiter seit, Pfadi seit). Beruf und die beiden Jahre trägt man direkt darüber unter **Angaben für die Website** ein. Ohne Haken erscheint die Karte ohne Namen und ohne E-Mail-Adresse.
   Wer auf der Website eine andere E-Mail zeigen will als die des Kontos, trägt sie bei **E-Mail auf der Website** ein. Sie erscheint dann anstelle der Konto-Adresse.
7. **Website hochladen und umschalten** wie oben beschrieben.
8. **Einstellungen → Permalinks → Änderungen speichern** klicken (ohne etwas zu ändern), dann den Cache leeren.

## Abnahme nach dem Umschalten

- Alle Seiten im Menü öffnen, auf dem Handy und am Computer.
- Ein alter Link funktioniert: `/anschlag/` führt zu den Aktivitäten.
- Bei einer Aktivität ein Kind an- und wieder abmelden. Die Leitung sieht die Antwort im Dashboard.
- Das Kontaktformular senden. Die E-Mail kommt im Teampostfach an.
- Im Shop einen Artikel mit Grösse bestellen. Die Bestellung erscheint unter **Bestellungen**.
- Auf der Seite «Bilder» das Passwort eingeben. Die Alben erscheinen.

## Hinweis «Neue Website»

Auf der Startseite steht als erstes Bild ein Hinweis auf die neue Website mit dem Knopf «Feedback geben». Er verschwindet am 1. Februar 2027 von selbst. Der Code dazu steht in `src/app/home/feature/home-list/home-list.component.ts` und kann danach gelöscht werden.
