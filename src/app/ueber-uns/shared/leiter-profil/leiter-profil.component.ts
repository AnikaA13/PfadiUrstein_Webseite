import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';

import { WpLeiter } from '../../../shared/models/wp-types';

@Component({
  selector: 'app-leiter-profil',
  imports: [],
  templateUrl: './leiter-profil.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './leiter-profil.component.css',
})
export class LeiterProfilComponent {
  person = input.required<WpLeiter>();
  cardId = input.required<string>();
  flipped = input<boolean>(false);
  cardClick = output<string>();

  isStufenleiter = computed(() =>
    this.person().funktion.toLowerCase().startsWith('stufenleit')
  );

}
