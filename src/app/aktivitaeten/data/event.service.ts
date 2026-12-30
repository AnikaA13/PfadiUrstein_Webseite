import { Injectable, inject, computed } from '@angular/core';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';
import { WpEvent, WpGroup } from '../../shared/models/wp-types';

export interface GroupWithNextEvent {
  group: WpGroup;
  nextEvent: WpEvent | null;
  later: WpEvent[];
  placeName: string;
}

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly wp = inject(WordpressApiService);

  readonly groupsWithEvents = computed(() =>
    this.wp.groups().filter(g => g.has_event)
  );

  /** For each active group: the next upcoming event and its place name */
  readonly groupsWithNextEvent = computed((): GroupWithNextEvent[] => {
    const now = new Date();
    const places = this.wp.places();

    return this.groupsWithEvents().map(group => {
      const groupKey = `group${group.id}`;
      const upcoming = this.wp
        .events()
        .filter(e => e.meta[groupKey] === '1' && new Date(e.meta.end_time) >= now)
        .sort((a, b) => new Date(a.meta.start_time).getTime() - new Date(b.meta.start_time).getTime());

      const nextEvent = upcoming[0] ?? null;
      const placeId = nextEvent ? parseInt(nextEvent.meta.place, 10) : NaN;
      const placePost = places.find(p => p.id === placeId);
      const placeName = placePost ? placePost.title.rendered : '';

      return { group, nextEvent, placeName, later: upcoming.slice(1) };
    });
  });
}
