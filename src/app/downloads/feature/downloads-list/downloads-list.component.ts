import { BandComponent } from '../../../shared/ui/band/band.component';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';

@Component({
  selector: 'app-downloads-list',
  imports: [BandComponent, SwissDatePipe, HeaderComponent, LoadStatusComponent], changeDetection: ChangeDetectionStrategy.Eager,
 templateUrl: './downloads-list.component.html'})
export class DownloadsListComponent {
  readonly downloads = inject(WordpressApiService).downloads;
  readonly documents = computed(() => this.downloads().filter(d => d.download_url));
  private readonly sanitizer = inject(DomSanitizer);
  readonly selected = signal<number | null>(null);
  readonly preview = computed(() => {
    const doc = this.documents().find(d => d.id === this.selected());
    if (!doc?.download_url || !this.canPreview(doc.download_url)) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(new URL(doc.download_url, location.origin).href);
  });
  canPreview(value: string) {
    try {
      const url = new URL(value, location.origin);
      return url.origin === location.origin && url.pathname.startsWith('/wp-content/uploads/') && /\.pdf$/i.test(url.pathname);
    } catch { return false; }
  }
}
