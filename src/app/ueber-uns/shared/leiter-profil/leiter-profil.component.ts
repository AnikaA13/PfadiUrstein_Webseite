import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';

import { WpLeiter } from '../../../shared/models/wp-types';

@Component({
  selector: 'app-leiter-profil',
  imports: [],
  templateUrl: './leiter-profil.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './leiter-profil.component.css',
  host: { class: 'block' },
})
export class LeiterProfilComponent {
  person = input.required<WpLeiter>();
  cardId = input.required<string>();
  flipped = input<boolean>(false);
  cardClick = output<string>();

  isStufenleiter = computed(() =>
    this.person().funktion.toLowerCase().startsWith('stufenleit')
  );

  /** Name and domain of the address: if it is too long for one line, it breaks at the @ and nowhere else */
  email = computed(() => {
    const address = this.person().email;
    const at = address.lastIndexOf('@');
    return at > 0 ? [address.slice(0, at), address.slice(at)] : [address, ''];
  });

}
