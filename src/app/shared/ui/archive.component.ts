import { HeaderComponent } from './header/header.component';
import { BandComponent } from './band/band.component';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { map, Observable, of } from 'rxjs';
import { WordpressApiService, publicApi } from '../data/wordpress-api.service';
import { WpPostBase } from '../models/wp-types';
import { LoadStatusComponent } from './load-status.component';
interface Entry { title:string; url:string; thumbnail?:string; alt?:string }
interface Archive { title:string; entries:Entry[] }

@Component({
  imports: [HeaderComponent, BandComponent, RouterLink, FormsModule, LoadStatusComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<app-header>{{ result.hasValue() ? result.value().title : title }}</app-header><app-band tone="light" class="grow"><main class="space-y-4">
    @if (page === 'wiki') {
      <app-load-status [sources]="[facts]" [empty]="!facts().length" />
      @for (fact of facts(); track fact.id) { <p><a class="link" [routerLink]="fact.link">{{ fact.title.rendered }}</a></p> }
      @for (fact of facts(); track fact.id) { <article [id]="'fact'+fact.id"><h2 class="text-2xl font-bold text-gray-900">{{ fact.title.rendered }}</h2>
        <div [innerHTML]="fact.content.rendered"></div>@if (fact.image) { <img [src]="fact.image" alt="" loading="lazy"> }</article> }
    } @else {
      
      @if (page === 'suche') { <form action="/suche" method="get" class="flex flex-wrap items-end gap-3"><label class="field-label grow max-w-md">Suchbegriff <input class="field" name="q" [value]="query().get('q') || ''" required></label><button class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors">Suchen</button></form> }
      @if (result.isLoading()) { <p role="status">Wird geladen …</p> }
      @else if (result.error()) { @if (missing()) { <p>Galerie nicht gefunden.</p> } @else { <p role="alert">Laden fehlgeschlagen. <button type="button" class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" (click)="result.reload()">Erneut versuchen</button></p> } }
      @else if (result.hasValue()) {
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">@for (entry of result.value().entries; track entry.url) {
          <a class="link" [href]="entry.url">@if (entry.thumbnail) { <img loading="lazy" [src]="entry.thumbnail" [alt]="entry.alt || 'Foto in Originalgrösse öffnen'"> } @else { {{ entry.title }} }</a>
        } @empty { @if (page !== 'suche' || query().get('q')) { <p>Keine Einträge gefunden.</p> } }</div>
      }
    }
  </main></app-band>`,
})
export class ArchiveComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly wp = inject(WordpressApiService);
  readonly page = this.route.snapshot.routeConfig?.path;
  readonly title = this.route.snapshot.data['label'] as string;
  readonly query = toSignal(this.route.queryParamMap,{requireSync:true});
  readonly params = toSignal(this.route.paramMap,{requireSync:true});
  readonly facts = this.wp.collection<WpPostBase>('records/fact');
  readonly result = rxResource({
    params: () => ({slug:this.params().get('slug') || '', group:this.query().get('gruppe') || '', q:this.query().get('q') || ''}),
    stream: ({params}): Observable<Archive> => {
      if (this.page === 'bilder/gallery/:slug') {
        return this.wp.http.get<{title:string;images: Entry[]}>(publicApi+'/gallery',{params:{slug:params.slug}})
          .pipe(map(g => ({title:g.title,entries:g.images})));
      }
      if (this.page === 'bilder') {
        return this.wp.http.get<{slug:string;title:string}[]>(publicApi+'/galleries',{params:{group:params.group}})
          .pipe(map(groups => ({title:this.title, entries:groups.map(g => ({title:g.title,url:'/bilder/gallery/'+g.slug}))})));
      }
      if (this.page === 'suche' && params.q) {
        return this.wp.http.get<Entry[]>(publicApi+'/search',{params:{q:params.q}}).pipe(map(entries => ({title:this.title,entries})));
      }
      return of<Archive>({title:this.title, entries:[]});
    },
  });
  missing() { return (this.result.error() as HttpErrorResponse)?.status === 404; }
}
