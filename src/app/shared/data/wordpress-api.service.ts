import { untracked, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { WpCamp, WpDownload, WpEvent, WpGroup, WpLeiter, WpNews, WpPlace, Product } from '../models/wp-types';

export const publicApi = environment.wpApiUrl + '/urstein-public/v1';

@Injectable({ providedIn: 'root' })
export class WordpressApiService {
  readonly http = inject(HttpClient);

  collection<T>(path: string) {
    const data = signal<T[]>([]);
    const loading = signal(false);
    const error = signal(false);
    let requested = false;
    const load = () => {
      requested = true;
      loading.set(true);
      error.set(false);
      this.http.get<T[]>(publicApi + '/' + path).subscribe({
        next: items => { data.set(items); loading.set(false); },
        error: () => { error.set(true); loading.set(false); },
      });
    };
    const read = () => { if (!requested) untracked(load); return data(); };
    return Object.assign(read, {
      loading: () => { if (!requested) untracked(load); return loading(); },
      error: () => { if (!requested) untracked(load); return error(); },
      retry: load,
    });
  }

  readonly events = this.collection<WpEvent>('records/event');
  readonly camps = this.collection<WpCamp>('records/camp');
  readonly news = this.collection<WpNews>('records/news');
  readonly downloads = this.collection<WpDownload>('records/download');
  readonly groups = this.collection<WpGroup>('groups');
  readonly leiterteam = this.collection<WpLeiter>('leiterteam');
  readonly places = this.collection<WpPlace>('records/place');
  readonly council = this.collection<WpLeiter>('elternkomitee');
  readonly products = this.collection<Product>('products');

  signup(body: { event_id: number; name: string; comment: string; attends: boolean }) {
    return this.http.post(publicApi + '/signup', body);
  }
}
