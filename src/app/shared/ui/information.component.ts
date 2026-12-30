import { HeaderComponent } from './header/header.component';
import { BandComponent } from './band/band.component';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  imports: [HeaderComponent, BandComponent, RouterLink],
  template: `<app-header>{{ title }}</app-header><app-band tone="light" class="grow">
  <!-- Text on the left, the short facts and links on the right -->
  <div class="grid gap-10 lg:grid-cols-[1fr_20rem] items-start">
    @switch (page) {
      @case ('apv') {
        <main class="prose-page">
          <p class="lead">Im Alt-Pfader-Verein bleiben ehemalige Pfadis mit der Abteilung verbunden. Sie geben Erfahrungen aus ihrer aktiven Zeit weiter und unterstützen die heutigen Leiterinnen und Leiter.</p>
          <p>Du warst bei der Pfadi Urstein und möchtest wieder Kontakt aufnehmen? Dann melde dich bei der Abteilungsleitung.</p>
          <p><a class="inline-block bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" routerLink="/kontakt">Abteilungsleitung schreiben</a></p>
        </main>
        <img class="w-full rounded-xl shadow-lg" src="assets/Pictures/ueber-apv.jpg" loading="lazy"
          alt="Historisches Foto: Pfadis beim Pingpong vor einem Lagerhaus in den Bergen">
      }
      @case ('pfadiheim') {
        <main class="prose-page">
          <p class="lead">Unser Pfadiheim liegt an der Schwellbrunnerstrasse 26 in Herisau. Hier treffen wir uns für viele Samstagsaktivitäten.</p>
          <p>Die Wölfe und Pfadis haben eigene Gruppenräume. Für gemeinsame Anlässe gibt es einen Gemeinschaftsraum und eine Küche.</p>
          <p>Das Heim steht für Pfadianlässe zur Verfügung. Eine Vermietung für private Feiern ist ausgeschlossen.</p>
        </main>
        <aside class="flex flex-col gap-2 lg:border-l lg:border-black/15 lg:pl-10">
          <h2 class="side-label font-sans">Adresse</h2>
          <p>Schwellbrunnerstrasse 26<br>9100 Herisau</p>
          <a class="link-more" href="https://map.search.ch/Herisau,Schwellbrunnerstr.26">Auf der Karte ansehen</a>
          <hr class="my-3 border-black/15">
          <h2 class="side-label font-sans">Heimverwaltung</h2>
          <a class="link-more" routerLink="/elternkomitee">Zum Elternkomitee</a>
        </aside>
      }
      @case ('kalender') {
        <main class="prose-page">
          <p class="lead">Im Jahreskalender findest du die wichtigsten Abteilungstermine und die Treffen der Biber.</p>
          <p><a class="inline-block bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" href="https://calendar.google.com/calendar/embed?src=5edpu07jdsvae396mc65sttl2o%40group.calendar.google.com&amp;ctz=Europe/Zurich">Jahreskalender öffnen</a></p>
        </main>
        <aside class="flex flex-col gap-2 lg:border-l lg:border-black/15 lg:pl-10">
          <h2 class="side-label font-sans">Nächster Samstag</h2>
          <p>Treffpunkt, Zeit und was du mitnehmen musst.</p>
          <a class="link-more" routerLink="/aktivitaeten">Zu den Aktivitäten</a>
          <hr class="my-3 border-black/15">
          <h2 class="side-label font-sans">Jahresprogramm</h2>
          <a class="link-more" routerLink="/downloads">Zu den Downloads</a>
        </aside>
      }
      @case ('jubilaeum') {
        <main class="prose-page">
          <p class="lead">Zum 100-jährigen Bestehen trafen sich Biber, Wölfe, Pfadis, Eltern und Ehemalige auf dem Festplatz im Schachen bei Herisau.</p>
          <p><a class="inline-block bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" routerLink="/bilder/gallery/100-jahre-jubilaeum">Fotos vom Jubiläum ansehen</a></p>
        </main>
        <aside class="flex flex-col gap-2 lg:border-l lg:border-black/15 lg:pl-10">
          <h2 class="side-label font-sans">Festplatz</h2>
          <p>Schachen bei Herisau</p>
          <a class="link-more" href="https://www.openstreetmap.org/?mlat=47.37939&amp;mlon=9.23354#map=16/47.37939/9.23354">Auf der Karte ansehen</a>
        </aside>
      }
      @case ('impressum') {
        <main class="prose-page">
          <h2>Datenschutz</h2>
          <p>Bei einer An- oder Abmeldung speichert der Verein den Namen des Kindes, die Aktivität, die Teilnahme und die freiwillige Bemerkung. Die zuständige Leitung kann die Rückmeldungen im geschützten WordPress-Bereich einsehen.</p>
          <p>Das Kontaktformular übermittelt Name, E-Mail-Adresse und Nachricht an das Teampostfach. Die Bekleidungsstelle erhält für eine Bestellung Name, E-Mail, Artikel, Grössen, Mengen und Kaufpreise sowie freiwillige Angaben zu Telefon, Adresse und Übergabe. WordPress speichert die Bestellung für die Bearbeitung und Abwicklung.</p>
          <p>Im Shop speichert dein Browser für den laufenden Tab eine Bestellkennung und einen Prüfwert. Damit kann eine unterbrochene Bestellung erneut bestätigt werden. Auf den Teamseiten wählen die Mitglieder selbst, welche persönlichen Angaben erscheinen.</p>
          <p>Für die Vereinsmitgliedschaft meldet die Abteilung ihre Mitglieder bei der Pfadibewegung Schweiz an. Für Auskunft oder Berichtigung deiner Angaben wende dich an die <a routerLink="/kontakt">Abteilungsleitung</a>.</p>
        </main>
        <aside class="flex flex-col gap-2 lg:border-l lg:border-black/15 lg:pl-10">
          <h2 class="side-label font-sans">Verantwortlich</h2>
          <p>Pfadi Urstein Herisau<br>Schwellbrunnerstrasse 25<br>9100 Herisau</p>
          <a class="link-more" routerLink="/kontakt">Abteilungsleitung kontaktieren</a>
        </aside>
      }
      @case ('offline') {
        <main class="prose-page">
          <p class="lead">Für aktuelle Aktivitäten und Formulare brauchst du eine Internetverbindung.</p>
          <p><a class="inline-block bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" href="/">Startseite erneut öffnen</a></p>
        </main>
      }
    }
  </div></app-band>`,
})
export class InformationComponent {
  private readonly route = inject(ActivatedRoute);
  readonly page = this.route.snapshot.routeConfig?.path;
  readonly title = this.route.snapshot.data['label'];
}
