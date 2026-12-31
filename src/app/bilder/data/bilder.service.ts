import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { MonoTypeOperatorFunction, tap } from 'rxjs';
import { publicApi } from '../../shared/data/wordpress-api.service';

export interface Album { slug: string; title: string; count: number; cover: string | null }
export interface Photo { url: string; large: string; thumbnail: string; alt: string }
export interface Gallery { title: string; images: Photo[] }

const storageKey = 'urstein-photos';

/** The token of an earlier correct password, as long as it has not run out */
function stored(): string {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    return saved && saved.expires * 1000 > Date.now() ? String(saved.token) : '';
  } catch { return ''; }
}

/**
 * The photos are for Pfadi families only. The password is checked by WordPress, which answers with
 * a token. Every gallery request sends that token, and WordPress checks it again each time.
 */
@Service()
export class BilderService {
  private readonly http = inject(HttpClient);
  private readonly token = signal(stored());
  readonly unlocked = computed(() => this.token() !== '');

  unlock(password: string) {
    return this.http.post<{ token: string; expires: number }>(publicApi + '/gallery-login', { password }).pipe(
      tap(answer => {
        try { localStorage.setItem(storageKey, JSON.stringify(answer)); } catch { /* Still works in this tab. */ }
        this.token.set(answer.token);
      }));
  }

  lock() {
    try { localStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
    this.token.set('');
  }

  albums() {
    return this.http.get<Album[]>(publicApi + '/galleries', this.options()).pipe(this.lockWhenRefused());
  }

  gallery(slug: string) {
    return this.http.get<Gallery>(publicApi + '/gallery', { ...this.options(), params: { slug } }).pipe(this.lockWhenRefused());
  }

  private options() { return { headers: { 'X-Urstein-Photos': this.token() } }; }

  /** The token ran out or the password was changed: back to the password form */
  private lockWhenRefused<T>(): MonoTypeOperatorFunction<T> {
    return tap({ error: (e: HttpErrorResponse) => { if (e.status === 401) this.lock(); } });
  }
}
