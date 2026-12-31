import { HeaderComponent } from './header/header.component';
import { BandComponent } from './band/band.component';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { Observable, of } from 'rxjs';
import { WordpressApiService, publicApi } from '../data/wordpress-api.service';
interface Entry { title:string; url:string }

/** Search over the pages, activities, camps, news and downloads in WordPress */
@Component({
  imports: [HeaderComponent, BandComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<app-header>{{ title }}</app-header><app-band tone="light" class="grow"><main class="space-y-4">
    <form action="/suche" method="get" class="flex flex-wrap items-end gap-3"><label class="field-label grow max-w-md">Suchbegriff <input class="field" name="q" [value]="query().get('q') || ''" required></label><button class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors">Suchen</button></form>
    @if (result.isLoading()) { <p role="status">Wird geladen …</p> }
    @else if (result.error()) { <p role="alert">Laden fehlgeschlagen. <button type="button" class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" (click)="result.reload()">Erneut versuchen</button></p> }
    @else if (result.hasValue()) {
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">@for (entry of result.value(); track entry.url) {
        <a class="link" [href]="entry.url">{{ entry.title }}</a>
      } @empty { @if (query().get('q')) { <p>Keine Einträge gefunden.</p> } }</div>
    }
  </main></app-band>`,
})
export class ArchiveComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly wp = inject(WordpressApiService);
  readonly title = this.route.snapshot.data['label'] as string;
  readonly query = toSignal(this.route.queryParamMap,{requireSync:true});
  readonly result = rxResource({
    params: () => this.query().get('q') || '',
    stream: ({params}): Observable<Entry[]> =>
      params ? this.wp.http.get<Entry[]>(publicApi+'/search',{params:{q:params}}) : of<Entry[]>([]),
  });
}
