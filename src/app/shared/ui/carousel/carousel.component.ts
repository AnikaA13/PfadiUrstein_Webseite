import { Component, DestroyRef, computed, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

/** One slide = one photo, one theme, one button */
export interface Slide {
  /** File name in assets/Pictures without the -1280/-2560 suffix */
  image: string;
  alt: string;
  /** CSS object-position, so faces stay visible when the photo is cropped */
  position?: string;
  title: string;
  text: string;
  button: string;
  path: string;
  fragment?: string;
  /** Query parameters of the link, e.g. {thema: 'website'} */
  query?: Record<string, string>;
}

@Component({
  selector: 'app-carousel',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './carousel.component.html',
})
export class CarouselComponent {
  readonly slides = input.required<Slide[]>();
  /** Milliseconds per slide when playing automatically */
  readonly interval = input(5000);

  readonly current = signal(0);
  readonly userPaused = signal(false);
  readonly hovered = signal(false);
  readonly focused = signal(false);
  readonly paused = computed(() => this.userPaused() || this.hovered() || this.focused());
  /** No automatic slide changes for people who asked their system for reduced motion */
  readonly autoplay = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    if (!this.autoplay) return;
    const timer = setInterval(() => { if (!this.paused()) this.next(); }, this.interval());
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  src(slide: Slide) { return `assets/Pictures/${slide.image}-1280.jpg`; }
  srcset(slide: Slide) { return `assets/Pictures/${slide.image}-1280.jpg 1280w, assets/Pictures/${slide.image}-2560.jpg 2560w`; }

  next() { this.current.update(i => (i + 1) % this.slides().length); }
  prev() { this.current.update(i => (i - 1 + this.slides().length) % this.slides().length); }
  goTo(index: number) { this.current.set(index); }
}
