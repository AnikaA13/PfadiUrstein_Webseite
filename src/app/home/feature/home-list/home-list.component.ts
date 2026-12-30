import { Component, inject } from '@angular/core';
import { CarouselComponent } from '../../../shared/ui/carousel/carousel.component';
import { PageCardComponent } from '../../../shared/ui/page-card/page-card.component';
import { HomeService } from '../../data/home.service';
import { SwissDatePipe } from '../../../shared/ui/swiss-date.pipe';
import { LoadStatusComponent } from '../../../shared/ui/load-status.component';
import { RouterLink } from '@angular/router';
import { WordpressApiService } from '../../../shared/data/wordpress-api.service';

@Component({
  selector: 'app-home-list',
  imports: [CarouselComponent, PageCardComponent, LoadStatusComponent, SwissDatePipe, RouterLink],
  templateUrl: './home-list.component.html',
  styleUrl: './home-list.component.css',
})
export class HomeListComponent {
  readonly wp = inject(WordpressApiService);
  readonly homeService = inject(HomeService);
  readonly feedItems   = this.homeService.feedItems;
}
