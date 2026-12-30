import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { Stat, StatsBandComponent } from '../../../shared/ui/stats-band/stats-band.component';

@Component({
  selector: 'app-ueber-uns-list',
  imports: [HeaderComponent, PageCardComponent, StatsBandComponent, RouterLink],
  templateUrl: './ueber-uns-list.component.html',
  styleUrl: './ueber-uns-list.component.css',
})
export class UeberUnsListComponent {
  readonly stats: Stat[] = [
    { value: 100, suffix: '+', label: 'Jahre Pfadi in Herisau' },
    { value: 70, prefix: 'rund ', label: 'Aktive' },
    { value: 5, label: 'Gemeinden' },
  ];
}
