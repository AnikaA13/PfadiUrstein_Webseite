import { Component, ChangeDetectionStrategy, ElementRef, computed, input, signal, viewChild } from '@angular/core';

export interface LightboxPhoto {
  /** Original file */
  url: string;
  /** Screen-sized copy for the big view */
  large: string;
  alt: string;
}

/**
 * Big view of one photo out of a list, on a dark full-screen layer.
 * Open it from the parent with open(index). Arrow keys, the buttons or a swipe change the photo.
 */
@Component({
  imports: [],
  selector: 'app-lightbox',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './lightbox.component.css',
  templateUrl: './lightbox.component.html',
})
export class LightboxComponent {
  readonly photos = input.required<LightboxPhoto[]>();
  readonly index = signal(0);
  readonly opened = signal(false);
  readonly photo = computed(() => this.photos()[this.index()]);
  /** Loaded ahead, so the next photo shows without a wait */
  readonly upcoming = computed(() => this.photos()[(this.index() + 1) % this.photos().length]);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private touchStart = 0;

  open(index: number) {
    this.index.set(index);
    this.opened.set(true);
    this.dialog().nativeElement.showModal();
  }

  close() { this.dialog().nativeElement.close(); }

  step(by: number) {
    const count = this.photos().length;
    if (count) this.index.update(i => (i + by + count) % count);
  }

  onTouchStart(event: TouchEvent) { this.touchStart = event.changedTouches[0].clientX; }

  /** A sideways swipe of at least 50 px changes the photo */
  onTouchEnd(event: TouchEvent) {
    const moved = event.changedTouches[0].clientX - this.touchStart;
    if (Math.abs(moved) > 50) this.step(moved < 0 ? 1 : -1);
  }
}
