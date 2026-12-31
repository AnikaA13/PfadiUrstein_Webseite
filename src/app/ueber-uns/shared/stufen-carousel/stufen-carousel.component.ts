import { Component, input, signal, computed, ChangeDetectionStrategy } from '@angular/core';

interface Slide { url: string; logo: boolean }

@Component({
  selector: 'app-stufen-carousel',
  imports: [],
  templateUrl: './stufen-carousel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './stufen-carousel.component.css',
})
export class StufenCarouselComponent {
  images = input.required<string[]>();
  /** Logo of the Stufe: first slide, shown whole on white instead of cropped like a photo */
  logo = input<string>();
  /** Name of the Stufe for the image descriptions */
  name = input('Stufe');

  slides = computed((): Slide[] => [
    ...(this.logo() ? [{ url: this.logo()!, logo: true }] : []),
    ...this.images().map(url => ({ url, logo: false })),
  ]);

  currentIndex = signal(0);

  current = computed(() => this.slides()[this.currentIndex()] ?? this.slides()[0]);

  prev(): void {
    this.currentIndex.update(i => (i === 0 ? this.slides().length - 1 : i - 1));
  }

  next(): void {
    this.currentIndex.update(i => (i >= this.slides().length - 1 ? 0 : i + 1));
  }

  goTo(index: number): void {
    this.currentIndex.set(index);
  }
}
