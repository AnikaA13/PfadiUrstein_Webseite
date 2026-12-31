import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { Stat, StatsBandComponent } from '../../../shared/ui/stats-band/stats-band.component';

/** The Pfadi Urstein Herisau was founded in 1919 */
const FOUNDED = 1919;

@Component({
  selector: 'app-ueber-uns-list',
  imports: [HeaderComponent, BandComponent, StatsBandComponent, RouterLink],
  templateUrl: './ueber-uns-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ueber-uns-list.component.css',
})
export class UeberUnsListComponent {
  readonly stats: Stat[] = [
    // Counts up by itself every new year
    { value: new Date().getFullYear() - FOUNDED, label: 'Jahre Pfadi in Herisau' },
    { value: 70, prefix: 'rund ', label: 'Aktive' },
    { value: 5, label: 'Gemeinden' },
  ];
}
