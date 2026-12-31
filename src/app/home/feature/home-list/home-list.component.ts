import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CarouselComponent, Slide } from '../../../shared/ui/carousel/carousel.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { HomeService } from '../../data/home.service';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { RouterLink } from '@angular/router';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { StufenService } from '../../../ueber-uns/data/stufen.service';

@Component({
  selector: 'app-home-list',
  imports: [CarouselComponent, BandComponent, LoadStatusComponent, SwissDatePipe, RouterLink],
  templateUrl: './home-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './home-list.component.css',
})
export class HomeListComponent {
  readonly wp = inject(WordpressApiService);
  readonly homeService = inject(HomeService);
  readonly feedItems   = this.homeService.feedItems;
  readonly stufen = inject(StufenService).stufen;

  /** Homepage slider: one photo, one theme, one button per slide */
  readonly slides: Slide[] = [
    { image: 'hero-gruppe-urstein', position: '55% 45%', alt: 'Gruppenfoto der Pfadi Urstein vor einem Lagerhaus mit Urstein-Fahne',
      title: 'Schnuppern', text: 'Komm an einem Samstagnachmittag vorbei und probier die Pfadi aus.',
      button: 'Schnupperbesuch anfragen', path: '/schnuppern' },
    { image: 'hero-gruppenfoto', position: '50% 40%', alt: 'Biber, Wölfe, Pfadis und Leitende beim gemeinsamen Gruppenfoto',
      title: 'Nächste Aktivitäten', text: 'Treffpunkt, Zeit und was du mitnehmen musst, für jede Stufe.',
      button: 'Aktivitäten ansehen', path: '/aktivitaeten' },
    { image: 'hero-zeltblick', position: '50% 60%', alt: 'Zwei Pfadis schauen aus dem Zelt auf die Wiese',
      title: 'Was ist Pfadi?', text: 'Abenteuer, Freundschaft und Natur, seit über 100 Jahren in Herisau.',
      button: 'Mehr erfahren', path: '/', fragment: 'was-ist-pfadi' },
    { image: 'hero-leiterteam', position: '50% 30%', alt: 'Ein Leiter erklärt den Pfadis im Wald den nächsten Posten',
      title: 'Unser Leiterteam', text: 'Die Leiterinnen und Leiter planen die Samstage und Lager.',
      button: 'Leiterteam kennenlernen', path: '/leiterteam' },
    { image: 'hero-bula-turm', position: '45% 50%', alt: 'Selbstgebauter Urstein-Turm im Bundeslager',
      title: 'Lager', text: 'Pfingstlager, Sommer- und Herbstlager: Tage und Nächte draussen.',
      button: 'Zu den Lagern', path: '/lager' },
  ];
}
