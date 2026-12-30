import { Component, input } from '@angular/core';

interface Collection {
  (): unknown[];
  loading(): boolean;
  error(): boolean;
  retry(): void;
}

@Component({
  selector: 'app-load-status',
  host: { '[hidden]': '!failed() && !loading() && !empty()' },
  template: `
    <div role="status">
      @if (failed()) {
        <p>Daten konnten nicht geladen werden. <button type="button" (click)="retry()">Erneut versuchen</button></p>
      } @else if (loading()) { <p>Wird geladen …</p> }
      @else if (empty()) { <p>{{ emptyText() }}</p> }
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
