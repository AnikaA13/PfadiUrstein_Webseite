import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal, viewChild, ChangeDetectionStrategy } from '@angular/core';

import { WpLeiter } from '../../../shared/models/wp-types';

/** Shared canvas to measure the width of a text in a given font */
let pen: CanvasRenderingContext2D | null | undefined;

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

  /** True when the address does not fit on one line in the text size of the other lines: then it is set smaller */
  readonly tightMail = signal(false);
  private readonly mail = viewChild<ElementRef<HTMLElement>>('mail');

  constructor() {
    const destroyRef = inject(DestroyRef);
    const card = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      // The card changes its width with the screen and the web font arrives late: measure again each time
      const observer = new ResizeObserver(() => this.fitMail());
      observer.observe(card);
      document.fonts?.ready.then(() => this.fitMail());
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private fitMail() {
    const line = this.mail()?.nativeElement;
    const row = line?.parentElement;
    pen ??= document.createElement('canvas').getContext('2d');
    if (!line || !row || !pen) return;
    // The row has the normal text size of the card, whatever size the address has right now
    const normal = getComputedStyle(row);
    pen.font = `${normal.fontWeight} ${normal.fontSize} ${normal.fontFamily}`;
    this.tightMail.set(pen.measureText(line.textContent ?? '').width > line.clientWidth);
  }
}
