import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { LagerService } from '../../data/lager.service';
import { HeaderComponent } from '../../../shared/ui/header/header.component';
import { BandComponent } from '../../../shared/ui/band/band.component';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { RouterLink } from '@angular/router';
import { StufenService } from '../../../ueber-uns/data/stufen.service';

@Component({
  selector: 'app-lager-list',
  imports: [HeaderComponent, BandComponent, LoadStatusComponent, SwissDatePipe, RouterLink],
  templateUrl: './lager-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './lager-list.component.css'
})
export class LagerListComponent {
  readonly lagerService = inject(LagerService);
  readonly wp  = inject(WordpressApiService);
  private readonly stufen = inject(StufenService);

  readonly upcoming = this.lagerService.upcomingCamps;
  readonly past     = this.lagerService.pastCamps;

  /** Stufen taking part in a camp */
  groupsForCamp(campId: number): string[] {
    const camp   = this.wp.camps().find(c => c.id === campId);
    if (!camp) return [];
    return this.stufen.namesForGroups(this.wp.groups().filter(g => camp.meta[`group${g.id}`] === '1'));
  }
}
