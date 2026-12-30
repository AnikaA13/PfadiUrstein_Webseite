import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { LeiterProfilComponent } from '../../shared/leiter-profil/leiter-profil.component';
import { WpLeiter } from '../../../shared/models/wp-types';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';

function sortStufenleiterFirst(a: WpLeiter, b: WpLeiter): number {
  const aIsSL = a.funktion.toLowerCase().startsWith('stufenleit');
  const bIsSL = b.funktion.toLowerCase().startsWith('stufenleit');
  if (aIsSL && !bIsSL) return -1;
  if (!aIsSL && bIsSL) return 1;
  return 0;
}

@Component({
  selector: 'app-ueber-uns-leiterteam',
  imports: [HeaderComponent, BandComponent, LeiterProfilComponent, LoadStatusComponent],
  templateUrl: './ueber-uns-leiterteam.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ueber-uns-leiterteam.component.css',
})
export class UeberUnsLeiterteamComponent {
  readonly personen = inject(WordpressApiService).leiterteam;

  flippedCard = signal<string | null>(null);

  onCardClick(cardId: string): void {
    this.flippedCard.update(current => current === cardId ? null : cardId);
  }

  abteilungsleitung = computed(() =>
    this.personen()
      .filter(p => p.funktion.toLowerCase().startsWith('abteilungsleit'))
      .sort(sortStufenleiterFirst)
  );

  stufen = computed(() => {
    const all = this.personen();
    const members = all.filter(p => !!p.stufe || !p.funktion.toLowerCase().startsWith('abteilungsleit'));
    const names = [...new Set(members.map(p => p.stufe || 'Leiterteam'))];
    return names.map(stufe => ({
      name: stufe,
      leiter: members.filter(p => (p.stufe || 'Leiterteam') === stufe).sort(sortStufenleiterFirst),
    }));
  });
}
