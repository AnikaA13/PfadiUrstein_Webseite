import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';

export interface Stat {
  value: number;
  /** Text before / after the number, e.g. "rund " or "+" */
  prefix?: string;
  suffix?: string;
  label: string;
}

/** Dark band with large numbers that count up once they scroll into view */
@Component({
  selector: 'app-stats-band',
  imports: [],
  templateUrl: './stats-band.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './stats-band.component.css',
})
export class StatsBandComponent {
  readonly stats = input.required<Stat[]>();
  /** Shown numbers; start at the final value so nothing is wrong without JavaScript or animation */
  readonly shown = signal<number[] | null>(null);

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.shown.set(this.stats().map(() => 0));
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        observer.disconnect();
        this.countUp();
      }, { threshold: 0.4 });
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  value(index: number) {
    return this.shown()?.[index] ?? this.stats()[index].value;
  }

  private countUp() {
    const start = performance.now();
    const duration = 1400;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.shown.set(this.stats().map(s => Math.round(s.value * eased)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}
