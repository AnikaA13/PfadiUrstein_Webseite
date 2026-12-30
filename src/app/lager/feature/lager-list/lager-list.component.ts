import { Component, inject } from '@angular/core';
import { LagerService } from '../../data/lager.service';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-lager-list',
  imports: [HeaderComponent, PageCardComponent, LoadStatusComponent, SwissDatePipe, RouterLink],
  templateUrl: './lager-list.component.html',
  styleUrl: './lager-list.component.css'
})
export class LagerListComponent {
  readonly lagerService = inject(LagerService);
  readonly wp  = inject(WordpressApiService);

  readonly upcoming = this.lagerService.upcomingCamps;
  readonly past     = this.lagerService.pastCamps;

  groupsForCamp(campId: number): string[] {
    const camp   = this.wp.camps().find(c => c.id === campId);
    if (!camp) return [];
    return this.wp.groups()
      .filter(g => camp.meta[`group${g.id}`] === '1')
      .map(g => g.title);
  }
}
