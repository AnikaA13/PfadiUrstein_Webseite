import { Injectable, inject, computed } from '@angular/core';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';
import { WpCamp, WpEvent, WpNews } from '../../shared/models/wp-types';

export type FeedItem =
  | { type: 'news'; post: WpNews }
  | { type: 'event'; post: WpEvent; placeName: string }
  | { type: 'camp'; post: WpCamp; placeName: string };

@Injectable({ providedIn: 'root' })
export class HomeService {
  private readonly wp = inject(WordpressApiService);

  readonly feedItems = computed((): FeedItem[] => {
    const now = new Date();
    const cutoff = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000); // 60 days ago
    const places = this.wp.places();

    const getPlaceName = (placeId: string) => {
      const id = parseInt(placeId, 10);
      return places.find(p => p.id === id)?.title.rendered ?? '';
    };

    const groupsWithEvents = this.wp.groups().filter(g => g.has_event);

    // Up to 2 upcoming events per active group
    const eventItems: FeedItem[] = [];
    for (const group of groupsWithEvents) {
      const key = `group${group.id}`;
      const upcoming = this.wp
        .events()
        .filter(e => e.meta[key] === '1' && new Date(e.meta.end_time) >= now)
        .sort((a, b) => new Date(a.meta.start_time).getTime() - new Date(b.meta.start_time).getTime())
        .slice(0, 2);
      for (const post of upcoming) {
        eventItems.push({ type: 'event', post, placeName: getPlaceName(post.meta.place) });
      }
    }

    const campItems: FeedItem[] = this.wp
      .camps()
      .filter(c => new Date(c.meta.end_date) >= cutoff)
      .sort((a, b) => a.meta.start_date.localeCompare(b.meta.start_date))
      .slice(0, 4)
      .map(post => ({ type: 'camp', post, placeName: getPlaceName(post.meta.place) }));

    const newsItems: FeedItem[] = this.wp
      .news()
      .filter(n => new Date(n.date) >= cutoff)
      .map(post => ({ type: 'news', post }));

    const all = [...newsItems, ...campItems, ...eventItems];
    // Sort by date descending, deduplicate by id+type
    const seen = new Set<string>();
    return all
      .filter(item => {
        const key = `${item.type}-${item.post.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => new Date(b.post.date).getTime() - new Date(a.post.date).getTime());
  });
}
