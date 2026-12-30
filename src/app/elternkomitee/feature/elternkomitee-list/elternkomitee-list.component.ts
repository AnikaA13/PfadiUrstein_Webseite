import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { LeiterProfilComponent } from '../../../ueber-uns/shared/leiter-profil/leiter-profil.component';

@Component({
  selector: 'app-elternkomitee-list',
  imports: [HeaderComponent, BandComponent, LoadStatusComponent, LeiterProfilComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './elternkomitee-list.component.html',
})
export class ElternkomiteListComponent {
  readonly flippedCard = signal<string | null>(null);
  onCardClick(id: string) { this.flippedCard.update(value => value === id ? null : id); }
  readonly people = inject(WordpressApiService).council;
}
