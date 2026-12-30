import { HeaderComponent } from './header/header.component';
import { PageCardComponent } from './page-card/page-card.component';
import { Component, computed, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { WordpressApiService, publicApi } from '../data/wordpress-api.service';
import { WpPostBase } from '../models/wp-types';
import { SwissDatePipe } from './swiss-date.pipe';
import { SignupComponent } from '../../aktivitaeten/ui/signup.component';
import { LoadStatusComponent } from './load-status.component';

interface Detail extends WpPostBase {
  meta?: Record<string, string>;
  signup_sheet?: string; last_info?: string; download_url?: string;
}

@Component({
  imports: [HeaderComponent, PageCardComponent, SwissDatePipe, SignupComponent, LoadStatusComponent, RouterLink],
  template: `<app-header>{{ result.hasValue() ? result.value().title.rendered : missing() ? 'Seite nicht gefunden' : 'Pfadi Urstein' }}</app-header><app-page-card><main class="p-6 md:p-10 space-y-4 text-gray-800 leading-relaxed max-w-3xl">
    @if (result.isLoading()) { <p role="status">Wird geladen …</p> }
    @else if (result.error()) {
      @if (!missing()) { <h2 class="text-2xl md:text-3xl font-bold text-gray-900">Seite konnte nicht geladen werden</h2> }
      @if (!missing()) { <button type="button" class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" (click)="result.reload()">Erneut versuchen</button> }
      <a class="underline block" routerLink="/">Zur Startseite</a>
    } @else if (result.value(); as post) {
      
      @if (post.image) { <img class="max-h-96 object-contain rounded" [src]="post.image" alt=""> }
      @if (post.meta; as m) {
        <p>{{ m['start_time'] || m['start_date'] | swissDate:!!m['start_time'] }} – {{ m['end_time'] || m['end_date'] | swissDate:!!m['end_time'] }}</p>
        <app-load-status [sources]="[wp.groups, wp.places]" />
        <p>{{ groups().join(' · ') }}</p>
        @for (key of ['place', 'finish_place']; track key) {
          @if (place(m[key]); as p) {
            <p><strong>{{ key === 'finish_place' ? 'Abtreten' : m['start_date'] ? 'Lagerort' : 'Treffpunkt' }}</strong> {{ p.title.rendered }}
            @if (p.mapUrl) { <a class="underline" [href]="p.mapUrl">Karte öffnen</a> }</p>
          }
        }
        @if (m['bring']) { <h2 class="text-xl font-bold text-gray-900">Mitnehmen</h2><p>{{ m['bring'] }}</p> }
        <p class="whitespace-pre-line">{{ m['description'] }}</p>
      }
      <div class="space-y-3" [innerHTML]="post.content.rendered"></div>
      @if (post.signup_sheet) { <p><a class="underline" [href]="post.signup_sheet">Lageranmeldung herunterladen (PDF)</a></p> }
      @if (post.last_info) { <p><a class="underline" [href]="post.last_info">Letzte Lagerinfos herunterladen (PDF)</a></p> }
      @if (post.download_url) { <a class="underline" [href]="post.download_url">Dokument herunterladen</a> }

    }
  </main></app-page-card>
  @if (result.hasValue() && canSignup()) { <app-signup [eventId]="result.value().id" [start]="result.value().meta!['start_time']" [eventTitle]="result.value().title.rendered" /> }`,
})
export class DetailComponent {
  readonly wp = inject(WordpressApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly url = toSignal(this.route.url, {requireSync: true});
  readonly result = rxResource({
    params: () => {
      const pieces = this.url().map(p => p.path);
      return this.route.snapshot.data['kind'] ? {kind: this.route.snapshot.data['kind'] as string, path: pieces.slice(1).join('/')} :
        {kind: 'page', path: pieces.join('/')};
    },
    stream: ({params}) => this.wp.http.get<Detail>(publicApi + '/detail/' + params.kind, {params: {path: params.path}}),
  });
  readonly missing = computed(() => (this.result.error() as HttpErrorResponse | undefined)?.status === 404);
  readonly groups = computed(() => this.wp.groups().filter(g => this.result.value()?.meta?.['group' + g.id] === '1').map(g => g.title));
  readonly canSignup = computed(() => Date.parse(this.result.value()?.meta?.['end_time'] ?? '') >= Date.now());
  place(id: string) { return this.wp.places().find(p => p.id === Number(id)); }
  constructor() {
    effect(() => { if (this.result.hasValue()) this.title.setTitle(this.result.value().title.rendered + ' · Pfadi Urstein');
      else if (this.missing()) this.title.setTitle('Seite nicht gefunden · Pfadi Urstein'); });
  }
}
