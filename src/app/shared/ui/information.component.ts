import { HeaderComponent } from './header/header.component';
import { PageCardComponent } from './page-card/page-card.component';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  imports: [HeaderComponent, PageCardComponent, RouterLink],
  template: `<app-header>{{ title }}</app-header><app-page-card><main class="p-6 md:p-10 space-y-4 text-gray-800 leading-relaxed max-w-3xl">
    @switch (page) {
      @case ('apv') { <p>Im Alt-Pfader-Verein bleiben ehemalige Pfadis mit der Abteilung verbunden. Sie geben Erfahrungen aus ihrer aktiven Zeit weiter und unterstützen die heutigen Leiterinnen und Leiter.</p>
        <p>Du warst bei der Pfadi Urstein und möchtest wieder Kontakt aufnehmen? Schreib der <a class="underline" routerLink="/kontakt">Abteilungsleitung</a>.</p> }
      @case ('abteilungskomitee') { <p>Das Komitee unterstützt den Vereinsbetrieb. Dazu gehören die Finanzen, das Pfadiheim, Kontakte zu Behörden und die Hauptversammlung. Die Aktivitäten und Lager organisiert das Leiterteam.</p>
        <p><a class="underline" routerLink="/elternkomitee">Mitglieder und Zuständigkeiten</a> · <a class="underline" routerLink="/kontakt">Kontakt aufnehmen</a></p> }
      @case ('pfadiheim') { <p>Unser Pfadiheim liegt an der Schwellbrunnerstrasse 26 in 9100 Herisau. Hier treffen wir uns für viele Samstagsaktivitäten. Die Wölfe und Pfadis haben eigene Gruppenräume. Für gemeinsame Anlässe gibt es einen Gemeinschaftsraum und eine Küche.</p>
        <p>Das Heim steht für Pfadianlässe zur Verfügung. Eine Vermietung für private Feiern ist ausgeschlossen.</p>
        <p><a class="underline" href="https://map.search.ch/Herisau,Schwellbrunnerstr.26">Pfadiheim auf der Karte</a> · <a class="underline" routerLink="/elternkomitee">Heimverwaltung</a></p> }
      @case ('kalender') { <p>Im Jahreskalender findest du die wichtigsten Abteilungstermine und die Treffen der Biber. Den Treffpunkt und die Angaben für den nächsten Samstag findest du beim <a class="underline" routerLink="/aktivitaeten">Anschlag</a>.</p>
        <p><a class="underline" href="https://calendar.google.com/calendar/embed?src=5edpu07jdsvae396mc65sttl2o%40group.calendar.google.com&amp;ctz=Europe/Zurich">Jahreskalender öffnen</a> · <a class="underline" routerLink="/downloads">Jahresprogramm herunterladen</a></p> }
      @case ('jubilaeum') { <p>Zum 100-jährigen Bestehen trafen sich Biber, Wölfe, Pfadis, Eltern und Ehemalige auf dem Festplatz im Schachen bei Herisau.</p>
        <p><a class="underline" href="https://www.openstreetmap.org/?mlat=47.37939&amp;mlon=9.23354#map=16/47.37939/9.23354">Festplatz auf der Karte</a> · <a class="underline" routerLink="/bilder/gallery/100-jahre-jubilaeum">Fotos vom Jubiläum</a></p> }
      @case ('impressum') { <h2 class="text-2xl md:text-3xl font-bold text-gray-900">Pfadi Urstein Herisau</h2><p>Schwellbrunnerstrasse 25, 9100 Herisau. <a class="underline" routerLink="/kontakt">Abteilungsleitung kontaktieren</a></p>
        <h2 class="text-2xl md:text-3xl font-bold text-gray-900">Datenschutz</h2><p>Bei einer An- oder Abmeldung speichert der Verein den Namen des Kindes, die Aktivität, die Teilnahme und die freiwillige Bemerkung. Die zuständige Leitung kann die Rückmeldungen im geschützten WordPress-Bereich einsehen.</p>
        <p>Das Kontaktformular übermittelt Name, E-Mail-Adresse und Nachricht an das Teampostfach. Die Bekleidungsstelle erhält für eine Bestellung Name, E-Mail, Artikel, Grössen, Mengen und Kaufpreise sowie freiwillige Angaben zu Telefon, Adresse und Übergabe. WordPress speichert die Bestellung für die Bearbeitung und Abwicklung.</p>
        <p>Im Shop speichert dein Browser für den laufenden Tab eine Bestellkennung und einen Prüfwert. Damit kann eine unterbrochene Bestellung erneut bestätigt werden. Auf den Teamseiten wählen die Mitglieder selbst, welche persönlichen Angaben erscheinen.</p>
        <p>Für die Vereinsmitgliedschaft meldet die Abteilung ihre Mitglieder bei der Pfadibewegung Schweiz an. Für Auskunft oder Berichtigung deiner Angaben wende dich an die <a class="underline" routerLink="/kontakt">Abteilungsleitung</a>.</p> }
      @case ('offline') { <p>Für aktuelle Aktivitäten und Formulare brauchst du eine Internetverbindung.</p><a class="underline" href="/">Startseite erneut öffnen</a> }
    }
  </main></app-page-card>`,
})
export class InformationComponent {
  private readonly route = inject(ActivatedRoute);
  readonly page = this.route.snapshot.routeConfig?.path;
  readonly title = this.route.snapshot.data['label'];
}
