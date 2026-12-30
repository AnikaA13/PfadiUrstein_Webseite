import { Injectable, inject } from '@angular/core';
import { WordpressApiService } from '../../shared/data/wordpress-api.service';

@Injectable({ providedIn: 'root' })
export class LeiterService {
  readonly leiter = inject(WordpressApiService).leiterteam;
}
