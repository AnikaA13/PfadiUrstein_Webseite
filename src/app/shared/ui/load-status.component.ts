import { Component, input, ChangeDetectionStrategy } from '@angular/core';

interface Collection {
  (): unknown[];
  loading(): boolean;
  error(): boolean;
  retry(): void;
}

/** Loading, error and empty states that match the page cards */
@Component({
  selector: 'app-load-status',
  host: { '[hidden]': '!failed() && !loading() && !empty()', class: 'block' },
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div role="status" aria-live="polite" class="py-4">
      @if (failed()) {
        <div class="bg-white/80 text-gray-900 rounded-xl border-l-4 border-(--urstein-red-dark) p-5 md:p-6 max-w-xl">
          <p class="font-serif text-xl font-bold text-gray-900">Das hat gerade nicht geklappt</p>
          <p class="text-gray-700 mt-1">Die Inhalte konnten nicht geladen werden. Prüfe deine Internetverbindung und versuche es nochmals.</p>
          <button type="button" (click)="retry()"
            class="mt-4 bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--urstein-red-dark)">
            Erneut versuchen
          </button>
        </div>
      } @else if (loading()) {
        <span class="sr-only">Wird geladen …</span>
        <div class="grid gap-4 sm:grid-cols-2" aria-hidden="true">
          @for (row of [1, 2]; track row) {
            <div class="bg-white/60 rounded-xl p-5 flex gap-4 animate-pulse motion-reduce:animate-none">
              <div class="w-16 h-16 rounded-lg bg-(--secondary) shrink-0"></div>
              <div class="flex-1 space-y-3 py-1">
                <div class="h-3 w-1/3 rounded-full bg-(--secondary)"></div>
                <div class="h-4 w-3/4 rounded-full bg-(--secondary)"></div>
                <div class="h-3 w-1/2 rounded-full bg-(--secondary)"></div>
              </div>
            </div>
          }
        </div>
      } @else if (empty()) {
        <div class="flex items-center gap-4">
          <img src="assets/Pictures/logo-nav.png" alt="" class="h-10 w-auto opacity-60">
          <p>{{ emptyText() }}</p>
        </div>
      }
    </div>`,
})
export class LoadStatusComponent {
  sources = input.required<Collection[]>();
  empty = input(false);
  emptyText = input('Noch keine Einträge veröffentlicht.');
  failed() { return this.sources().some(s => s.error()); }
  loading() { return this.sources().some(s => s.loading()); }
  retry() { this.sources().filter(s => s.error()).forEach(s => s.retry()); }
}
