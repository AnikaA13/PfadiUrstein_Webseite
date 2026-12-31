import { HeaderComponent } from './header/header.component';
import { BandComponent } from './band/band.component';
import { Component, computed, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { WordpressApiService, publicApi } from '../data/wordpress-api.service';
import { WpPostBase } from '../models/wp-types';
import { SwissDatePipe } from './swiss-date.pipe';
import { SignupComponent } from '../../aktivitaeten/ui/signup.component';
import { LoadStatusComponent } from './load-status.component';
import { StufenService } from '../../ueber-uns/data/stufen.service';

/** One tile at the top of an activity or camp page */
interface Fact { label: string; value: string; mapUrl?: string }
const timeOnly = new Intl.DateTimeFormat('de-CH', { timeZone: 'Europe/Zurich', timeStyle: 'short' });

interface Detail extends WpPostBase {
  meta?: Record<string, string>;
  signup_sheet?: string; last_info?: string; download_url?: string;
}

@Component({
  imports: [HeaderComponent, BandComponent, SignupComponent, LoadStatusComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<app-header>{{ result.hasValue() ? result.value().title.rendered : missing() ? 'Seite nicht gefunden' : 'Pfadi Urstein' }}</app-header>
  @if (result.isLoading()) { <app-band tone="light" class="grow"><p role="status">Wird geladen …</p></app-band> }
  @else if (result.error()) {
    <app-band tone="light" class="grow"><div class="space-y-4">
      @if (!missing()) {
        <h2 class="text-2xl md:text-3xl font-bold">Seite konnte nicht geladen werden</h2>
        <button type="button" class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" (click)="result.reload()">Erneut versuchen</button>
      } @else { <p class="lead">Diese Seite gibt es nicht oder nicht mehr.</p> }
      <p><a class="link-more" routerLink="/">Zur Startseite</a></p>
    </div></app-band>
  } @else if (result.value(); as post) {
    <!-- The key facts as tiles -->
    @if (facts().length) {
      <app-band compact>
        <app-load-status [sources]="[wp.groups, wp.places]" />
        <dl class="flex flex-wrap gap-4">
          @for (fact of facts(); track fact.label) {
            <div class="flex-1 basis-52 bg-white text-gray-900 rounded-xl shadow-md px-5 py-4">
              <dt class="side-label">{{ fact.label }}</dt>
              <dd class="mt-1 text-lg font-semibold">{{ fact.value }}</dd>
              @if (fact.mapUrl) { <dd class="mt-1"><a class="link-more text-sm" [href]="fact.mapUrl" target="_blank" rel="noopener">Karte öffnen</a></dd> }
            </div>
          }
        </dl>
      </app-band>
    }
    @if (hasBody() || canSignup()) {
      <app-band tone="light" class="grow">
        @if (hasBody()) {
          <main class="prose-page">
            @if (post.image) { <img class="max-h-96 object-contain" [src]="post.image" alt=""> }
            @if (post.meta?.['description']; as text) { <p class="whitespace-pre-line">{{ text }}</p> }
            @if (post.content.rendered.trim()) { <div class="space-y-4" [innerHTML]="post.content.rendered"></div> }
            @if (downloads().length) {
              <div class="flex flex-wrap gap-3 pt-2">
                @for (file of downloads(); track file.url) {
                  <a class="bg-(--background1) text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-(--urstein-red-dark) transition-colors" [href]="file.url">{{ file.label }}</a>
                }
              </div>
            }
          </main>
        }
        @if (canSignup()) {
          <div [class]="hasBody() ? 'mt-12 pt-10 border-t border-black/15' : ''">
            <app-signup [eventId]="post.id" [start]="post.meta!['start_time']" [eventTitle]="post.title.rendered" />
          </div>
        }
      </app-band>
    }
  }`,
})
export class DetailComponent {
  readonly wp = inject(WordpressApiService);
  private readonly stufen = inject(StufenService);
  private readonly date = new SwissDatePipe();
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
  readonly groups = computed(() => this.stufen.namesForGroups(this.wp.groups().filter(g => this.result.value()?.meta?.['group' + g.id] === '1')));
  readonly canSignup = computed(() => Date.parse(this.result.value()?.meta?.['end_time'] ?? '') >= Date.now());
  place(id: string) { return this.wp.places().find(p => p.id === Number(id)); }
  /** When, where, who and what to bring, for an activity or a camp */
  readonly facts = computed((): Fact[] => {
    const m = this.result.value()?.meta;
    const start = m?.['start_time'] || m?.['start_date'];
    if (!m || !start) return [];
    const end = m['end_time'] || m['end_date'];
    const withTime = !!m['start_time'];
    const sameDay = withTime && this.date.transform(start) === this.date.transform(end);
    const facts: Fact[] = [{label: 'Wann', value: this.date.transform(start, withTime) +
      (end ? ' – ' + (sameDay ? timeOnly.format(new Date(end)) : this.date.transform(end, withTime)) : '')}];
    for (const key of ['place', 'finish_place']) {
      const place = this.place(m[key]);
      if (place) facts.push({label: key === 'finish_place' ? 'Abtreten' : m['start_date'] ? 'Lagerort' : 'Treffpunkt',
        value: place.title.rendered, mapUrl: place.mapUrl});
    }
    const groups = this.groups();
    if (groups.length) facts.push({label: groups.length > 1 ? 'Stufen' : 'Stufe', value: groups.join(', ')});
    if (m['bring']) facts.push({label: 'Mitnehmen', value: m['bring']});
    return facts;
  });
  readonly downloads = computed(() => {
    const post = this.result.value();
    return [
      {url: post?.signup_sheet, label: 'Lageranmeldung herunterladen (PDF)'},
      {url: post?.last_info, label: 'Letzte Lagerinfos herunterladen (PDF)'},
      {url: post?.download_url, label: 'Dokument herunterladen'},
    ].filter(file => file.url);
  });
  readonly hasBody = computed(() => {
    const post = this.result.value();
    return !!(post?.image || post?.meta?.['description'] || post?.content.rendered.trim() || this.downloads().length);
  });
  constructor() {
    effect(() => { if (this.result.hasValue()) this.title.setTitle(this.result.value().title.rendered + ' · Pfadi Urstein');
      else if (this.missing()) this.title.setTitle('Seite nicht gefunden · Pfadi Urstein'); });
  }
}
