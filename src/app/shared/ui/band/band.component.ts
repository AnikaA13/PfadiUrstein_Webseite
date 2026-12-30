import { Component, booleanAttribute, input, ChangeDetectionStrategy } from '@angular/core';

/**
 * Full-width section. The content sits in the same centred column as the rest of the site.
 * Add class="grow" to the last band of a page if it is light, so it reaches down to the footer.
 */
@Component({
  selector: 'app-band',
  imports: [],
  templateUrl: './band.component.html',
  styleUrl: './band.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'flex flex-col' },
})
export class BandComponent {
  /** 'red' continues the page colour, 'light' is the beige of the cards */
  readonly tone = input<'red' | 'light'>('red');
  /** Less space above and below, for a band that holds only a sentence or two */
  readonly compact = input(false, { transform: booleanAttribute });
}
