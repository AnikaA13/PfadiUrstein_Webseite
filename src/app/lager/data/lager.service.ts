import { computed, inject, Injectable } from '@angular/core';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';

@Injectable({ providedIn: 'root' })
export class LagerService {
  private readonly wp = inject(WordpressApiService);
  // Camp dates in the theme are calendar dates, including the entire last day.
  private readonly today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Zurich',
    year:'numeric',month:'2-digit',day:'2-digit' });
  readonly upcomingCamps = computed(() => this.wp.camps()
    .filter(c => c.meta.end_date >= this.today.format(new Date()))
    .sort((a,b) => a.meta.start_date.localeCompare(b.meta.start_date)));
  readonly pastCamps = computed(() => this.wp.camps()
    .filter(c => c.meta.end_date < this.today.format(new Date()))
    .sort((a,b) => b.meta.start_date.localeCompare(a.meta.start_date)));
}
