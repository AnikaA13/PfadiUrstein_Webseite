import { Injectable, inject } from '@angular/core';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';

@Injectable({ providedIn: 'root' })
export class DownloadsService {
  private readonly wp = inject(WordpressApiService);

  readonly downloads = this.wp.downloads;
}
